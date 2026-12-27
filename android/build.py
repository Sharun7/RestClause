"""Offline Android builder. JDK 17+, SDK 35 and Build Tools 35 required."""
from pathlib import Path
import os,subprocess as sp,tempfile
here=Path(__file__).resolve().parent
sdk=Path(os.environ.get("ANDROID_HOME",os.environ.get("ANDROID_SDK_ROOT","")))
bt=Path(os.environ.get("RC_BUILD_TOOLS",sdk/"build-tools"/"35.0.0"))
platform=Path(os.environ.get("RC_ANDROID_JAR",sdk/"platforms"/"android-35"/"android.jar"))
def run(*argv,**kw):
    return sp.run(list(map(str,argv)),check=True,**kw)
suffix=".exe" if os.name=="nt" else ""
with tempfile.TemporaryDirectory() as tmp:
    d=Path(tmp)
    inputs=sorted((here/"src").rglob("*.java"))
    compiler=["java","-jar",os.environ["RC_ECJ"],"-8","-proc:none"] if os.getenv("RC_ECJ") else ["javac","-source","8","-target","8"]
    run(*compiler,"-encoding","UTF-8","-classpath",platform,"-d",d,*inputs)
    run("java","-cp",bt/"lib"/"d8.jar","com.android.tools.r8.D8","--lib",platform,"--min-api","26","--output",d,*sorted(d.rglob("*.class")))
    aapt=bt/("aapt"+suffix)
    run(aapt,"package","-f","-M",here/"AndroidManifest.xml","-S",here/"res","-I",platform,"-F",d/"base.apk")
    run(aapt,"add","base.apk","classes.dex",cwd=d)
    run(bt/("zipalign"+suffix),"-f","4",d/"base.apk",d/"aligned.apk")
    key=Path(os.environ.get("RC_KEYSTORE",Path.home()/".restclause-debug.jks"))
    os.environ.setdefault("RC_PASS","android")
    if not key.exists():
        run("keytool","-genkeypair","-alias","demo","-keyalg","RSA","-validity","3500","-keystore",key,"-storepass:env","RC_PASS","-dname","CN=RestClause Test")
    out=here.parent/"release"/"RestClause.apk"
    out.parent.mkdir(exist_ok=True)
    tool=["java","-jar",bt/"lib"/"apksigner.jar"]
    run(*tool,"sign","--v4-signing-enabled","false","--ks",key,"--ks-pass","env:RC_PASS","--out",out,d/"aligned.apk")
    run(*tool,"verify","--verbose",out)
