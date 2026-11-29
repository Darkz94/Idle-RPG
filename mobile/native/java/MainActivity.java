package com.darkz94.idlerpg;
import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState){
  registerPlugin(IdleRpgUpdater.class);
  super.onCreate(savedInstanceState);
  WebSettings settings=bridge.getWebView().getSettings();
  settings.setUseWideViewPort(true);
  settings.setLoadWithOverviewMode(true);
 }
}
