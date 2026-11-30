package com.darkz94.idlerpg;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState){
  registerPlugin(IdleRpgUpdater.class);
  super.onCreate(savedInstanceState);
  WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
  View content=findViewById(android.R.id.content);
  ViewCompat.setOnApplyWindowInsetsListener(content, (view, windowInsets) -> {
   int safeTypes=WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout();
   Insets safe=windowInsets.getInsets(safeTypes);
   view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
   return new WindowInsetsCompat.Builder(windowInsets)
    .setInsets(safeTypes, Insets.NONE)
    .build();
  });
  ViewCompat.requestApplyInsets(bridge.getWebView());
  WebSettings settings=bridge.getWebView().getSettings();
  settings.setUseWideViewPort(true);
  settings.setLoadWithOverviewMode(true);
 }
}
