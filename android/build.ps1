param([string]$Tools,[string]$Platform,[string]$Java,[string]$Output)
$ErrorActionPreference='Stop'
$env:JAVA_HOME=$Java
$env:Path="$Java/bin;$env:Path"
$secret=Join-Path $HOME '.ivrit-community-signing'
New-Item -ItemType Directory -Force $secret | Out-Null
$store="$secret/ivrit.p12"
$pwdFile="$secret/ivrit.dpapi"
function Invoke-BuildTool($exe,[string[]]$params){& $exe @params; if($LASTEXITCODE){throw "$exe failed"}}
$build=Join-Path $Output work
New-Item -ItemType Directory -Force "$build/classes","$build/dex","$Output/outputs" | Out-Null
Set-Location $PSScriptRoot
if(!(Test-Path $pwdFile) -and !(Test-Path $store)){
 $val=[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(36))
 ConvertFrom-SecureString (ConvertTo-SecureString $val -AsPlainText -Force) | Set-Content $pwdFile
 $env:IVRIT_PASS=$val
 Invoke-BuildTool keytool @('-genkeypair','-storetype','PKCS12','-keystore',$store,'-storepass:env','IVRIT_PASS','-alias','ivrit','-keyalg','RSA','-keysize','3072','-validity','11000','-dname','CN=Ivrit, O=Community, C=BR')
}
$jar="$Platform/android.jar"
Invoke-BuildTool "$Tools/aapt2.exe" @('compile','--dir','res','-o',"$build/res.zip")
Invoke-BuildTool "$Tools/aapt2.exe" @('link','-o',"$build/base.apk",'-I',$jar,'--manifest','AndroidManifest.xml',"$build/res.zip")
Invoke-BuildTool javac @('-encoding','UTF-8','-source','8','-target','8','-classpath',$jar,'-d',"$build/classes",'MainActivity.java')
Invoke-BuildTool jar @('cf',"$build/classes.jar",'-C',"$build/classes",'.')
Invoke-BuildTool "$Tools/d8.bat" @('--release','--min-api','26','--lib',$jar,'--output',"$build/dex","$build/classes.jar")
Invoke-BuildTool jar @('uf',"$build/base.apk",'-C',"$build/dex",'classes.dex')
Invoke-BuildTool "$Tools/zipalign.exe" @('-f','4',"$build/base.apk","$build/aligned.apk")
$apk="$Output/outputs/Ivrit-1.2.apk"
$env:IVRIT_PASS=[Net.NetworkCredential]::new('',(Get-Content $pwdFile | ConvertTo-SecureString)).Password
try{Invoke-BuildTool "$Tools/apksigner.bat" @('sign','--ks',$store,'--ks-pass','env:IVRIT_PASS','--v4-signing-enabled','false','--out',$apk,"$build/aligned.apk")}finally{Remove-Item Env:IVRIT_PASS}
Invoke-BuildTool "$Tools/apksigner.bat" @('verify','--verbose',$apk)
