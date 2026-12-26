package org.example.ivrit;
import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
public class MainActivity extends Activity {
 private WebView web;
 private static final String HOME="https://ivrit.example.org/";
 public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().setStatusBarColor(0xff204cbe);
  web=new WebView(this);
  if(Build.VERSION.SDK_INT>=35){
   // Resize the WebView itself so its entire viewport stays clear of system UI.
   FrameLayout frame=new FrameLayout(this);
   frame.setBackgroundColor(0xfff4f7fd);
   frame.addView(web,FrameLayout.LayoutParams.MATCH_PARENT,FrameLayout.LayoutParams.MATCH_PARENT);
   frame.setOnApplyWindowInsetsListener((v,insets)->{
    android.graphics.Insets safe=insets.getInsets(WindowInsets.Type.systemBars()
      |WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
    v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
    return WindowInsets.CONSUMED;
   });
   setContentView(frame);
   int light=WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
     |WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
   getWindow().getInsetsController().setSystemBarsAppearance(light,light);
  }else{
   setContentView(web);
  }
  CookieManager.getInstance().setAcceptCookie(true);
  WebSettings w=web.getSettings();
  w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);
  w.setMediaPlaybackRequiresUserGesture(false);
  w.setAllowFileAccess(false);w.setAllowContentAccess(false);
  w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
    String url=r.getUrl().toString();
    if(url.equals(HOME))return false;
    if(r.hasGesture() && (url.startsWith(HOME)||url.startsWith("https://mymemory.translated.net/"))){
     try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,r.getUrl()));}catch(Exception ignored){}
    }
    return true;
   }
   public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
    if(r.isForMainFrame())error();
   }
   public void onReceivedHttpError(WebView v,WebResourceRequest r,WebResourceResponse e){
    if(r.isForMainFrame())error();
   }
  });
  web.loadUrl(HOME);
 }
 private void error(){
  if(isFinishing()||isDestroyed())return;
  new AlertDialog.Builder(this).setTitle("Ivrit").setMessage("Não foi possível abrir o tradutor. Confira a internet e tente novamente.")
   .setPositiveButton("Tentar novamente",(d,i)->web.loadUrl(HOME)).setNegativeButton("Sair",(d,i)->finish()).show();
 }
 protected void onPause(){CookieManager.getInstance().flush();web.evaluateJavascript("window.stopVoice && stopVoice()",null);web.onPause();super.onPause();}
 protected void onResume(){super.onResume();web.onResume();}
 protected void onDestroy(){web.destroy();super.onDestroy();}
}
