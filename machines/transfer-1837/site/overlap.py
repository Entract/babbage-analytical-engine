"""Feed a complete stroke and the decoded worker frames to the existing GEOS audit."""
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
AUDIT = HERE / '../../../readings/codex/transfer-1837/audit.py'
with tempfile.TemporaryDirectory() as work:
    # The audit runs its neighbouring stream and writes reports beside
    # itself, so give it a private working copy. Leave the original alone.
    folder = Path(work)
    shutil.copyfile(AUDIT, folder/'audit.py')
    (folder/'stream.mjs').write_text("import '"+(HERE/'test.mjs').as_uri()+"';\n", encoding='utf8')
    subprocess.run([sys.executable,'-B','audit.py','framed','stream',*sys.argv[1:]], cwd=folder, check=True)
