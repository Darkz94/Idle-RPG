import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
if(Capacitor.getPlatform()==="android"){
  let busy=false;
  window.saveToFile=async function(){
    if(busy)return;busy=true;
    try{
      if(typeof window.save_to_file!=="function")throw Error("Game not ready");
      if(!(await Share.canShare()).value)throw Error("Sharing unavailable");
      const data=window.save_to_file();
      if(typeof data!=="string"||!data)throw Error("No save returned");
      const path="idle-rpg-save-"+new Date().toISOString().replace(/[:.]/g,"-")+".txt";
      const result=await Filesystem.writeFile({path,data,directory:Directory.Cache,encoding:Encoding.UTF8});
      await Share.share({title:"Idle RPG save backup",files:[result.uri],dialogTitle:"Save or share your game backup"});
    }catch(error){console.warn("Android export incomplete",error);alert("Export was not completed. Use Save to keep progress on this device, then try Export again.");}
    finally{busy=false;}
  };
}
