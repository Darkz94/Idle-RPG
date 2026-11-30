package com.darkz94.idlerpg;
import android.content.Intent;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.*;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name="IdleRpgUpdater")
public class IdleRpgUpdater extends Plugin {
    private static final String APP="com.darkz94.idlerpg";
    private static final String REPO="https://github.com/Darkz94/Idle-RPG/releases/";
    private static final long MAX=100L*1024*1024;
    private final AtomicBoolean busy=new AtomicBoolean();
    private static String hex(byte[] bytes) {
        StringBuilder s=new StringBuilder();
        for(byte b:bytes)s.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
        return s.toString();
    }
    private int flags(){return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;}
    private long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    private PackageInfo current() throws Exception{return getContext().getPackageManager().getPackageInfo(APP,flags());}
    private String cert(PackageInfo p)throws Exception{
        Signature[] a=Build.VERSION.SDK_INT>=28?(p.signingInfo==null?null:p.signingInfo.getApkContentsSigners()):p.signatures;
        if(a==null||a.length!=1)throw new IOException("Invalid signer");
        return hex(MessageDigest.getInstance("SHA-256").digest(a[0].toByteArray()));
    }
    private HttpURLConnection open(String address)throws Exception{
        URL u=new URL(address);
        for(int i=0;i<6;i++){
            String h=u.getHost();
            if(!"https".equals(u.getProtocol())||u.getUserInfo()!=null||(u.getPort()!=-1&&u.getPort()!=443)||
              !("github.com".equalsIgnoreCase(h)||"release-assets.githubusercontent.com".equalsIgnoreCase(h)||"objects.githubusercontent.com".equalsIgnoreCase(h)))throw new IOException("Untrusted host");
            HttpURLConnection c=(HttpURLConnection)u.openConnection();
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent","Idle-RPG-Android");c.setRequestProperty("Accept-Encoding","identity");
            int status=c.getResponseCode();
            if(status>=300&&status<400){String next=c.getHeaderField("Location");c.disconnect();if(next==null)throw new IOException("Missing redirect");u=new URL(u,next);continue;}
            if(status!=200){c.disconnect();throw new IOException("HTTP "+status);}return c;
        }throw new IOException("Redirect limit");
    }
    private JSONObject latest()throws Exception{
        HttpURLConnection c=open(REPO+"latest/download/idle-rpg-update.json");
        ByteArrayOutputStream out=new ByteArrayOutputStream();
        try(InputStream in=c.getInputStream()){
            byte[] b=new byte[4096];int n;
            while((n=in.read(b))!=-1){if(out.size()+n>32768)throw new IOException("Manifest too large");out.write(b,0,n);}
        }finally{c.disconnect();}
        JSONObject m=new JSONObject(new String(out.toByteArray(),StandardCharsets.UTF_8));
        long v=m.getLong("versionCode"),size=m.getLong("size");
        String versionName=m.getString("versionName");
        String apkFileName=m.getString("apkFileName");
        if(m.getInt("schema")!=1||!APP.equals(m.getString("packageId"))||v<1||v>2100000000||size<1||size>MAX||
          !m.getString("sha256").matches("[a-f0-9]{64}")||!m.getString("certificateSha256").matches("[a-f0-9]{64}")||
          !versionName.matches("[0-9.]+-android\\."+v)||
          !apkFileName.equals("Idle-RPG-Android-v"+versionName+".apk"))throw new IOException("Invalid manifest");
        return m;
    }
    @PluginMethod public void check(PluginCall call){
        new Thread(()->{try{
            PackageInfo p=current();JSONObject m=latest();
            JSObject r=new JSObject();r.put("currentVersion",p.versionName);r.put("availableVersion",m.getString("versionName"));
            r.put("versionCode",m.getLong("versionCode"));r.put("available",m.getLong("versionCode")>code(p));
            r.put("compatible",cert(p).equals(m.getString("certificateSha256")));call.resolve(r);
        }catch(Exception e){call.reject("Update check unavailable");}}).start();
    }
    @PluginMethod public void install(PluginCall call){
        Integer requested=call.getInt("versionCode");
        if(requested==null||!busy.compareAndSet(false,true)){call.reject("Update not ready");return;}
        if(Build.VERSION.SDK_INT>=26&&!getContext().getPackageManager().canRequestPackageInstalls()){
            getActivity().runOnUiThread(()->{try{
                getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+APP)));
                JSObject r=new JSObject();r.put("permissionRequired",true);call.resolve(r);
            }catch(Exception e){call.reject("Allow installs from Idle RPG in Settings");}finally{busy.set(false);}});return;
        }
        new Thread(()->{
            File file=null;
            try{
                PackageInfo p=current();JSONObject m=latest();long v=m.getLong("versionCode"),size=m.getLong("size");
                if(v!=requested||v<=code(p)||!cert(p).equals(m.getString("certificateSha256")))throw new IOException("Incompatible update");
                File dir=new File(getContext().getCacheDir(),"apk-updates");
                if(!dir.isDirectory()&&!dir.mkdirs())throw new IOException("Cache unavailable");
                file=new File(dir,"update.apk");MessageDigest digest=MessageDigest.getInstance("SHA-256");
                HttpURLConnection c=open(REPO+"download/android-"+v+"/"+m.getString("apkFileName"));
                long total=0;int previous=-1;
                try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(file)){
                    byte[] b=new byte[32768];int n;
                    while((n=in.read(b))!=-1){
                        total+=n;if(total>size||total>MAX)throw new IOException("Size mismatch");
                        out.write(b,0,n);digest.update(b,0,n);int pct=(int)(100*total/size);
                        if(pct!=previous){previous=pct;JSObject r=new JSObject();r.put("percent",pct);notifyListeners("progress",r);}
                    }
                }finally{c.disconnect();}
                if(total!=size||!hex(digest.digest()).equals(m.getString("sha256")))throw new IOException("Checksum mismatch");
                PackageInfo downloaded=getContext().getPackageManager().getPackageArchiveInfo(file.getAbsolutePath(),flags());
                if(downloaded==null||!APP.equals(downloaded.packageName)||code(downloaded)!=v||!cert(p).equals(cert(downloaded)))throw new IOException("APK identity mismatch");
                Uri uri=FileProvider.getUriForFile(getContext(),APP+".updates",file);
                getActivity().runOnUiThread(()->{try{
                    Intent intent=new Intent(Intent.ACTION_VIEW);intent.setDataAndType(uri,"application/vnd.android.package-archive");
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);getActivity().startActivity(intent);
                    JSObject r=new JSObject();r.put("installerOpened",true);call.resolve(r);
                }catch(Exception e){call.reject("Installer unavailable");}finally{busy.set(false);}});return;
            }catch(Exception e){if(file!=null)file.delete();call.reject("Update rejected or download failed. Your game remains unchanged.");}
            busy.set(false);
        }).start();
    }
}
