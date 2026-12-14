"""Vendor only the icons used at runtime. The source archive is never executed."""
import json
import tarfile
from pathlib import Path
from xml.etree import ElementTree as ET

root = Path(__file__).resolve().parents[1]
mapping = dict(play='play', star='star', bolt='zap', heart='heart', right='arrow-right',
    back='arrow-left', fast='chevrons-right', sound='volume-2', mute='volume-x',
    full='maximize', gear='settings', close='x', check='check', trophy='trophy',
    book='book-marked', grid='layout-grid', pause='pause', radio='radio',
    undo='undo-2', home='house', hint='lightbulb', clock='timer', mic='mic',
    globe='earth', city='building-2', chip='cpu', pagoda='landmark', cap='graduation-cap',
    case='briefcase-business', bag='shopping-bag', toggle='toggle-right', off='toggle-left',
    exit='log-out')
icons = {}
with tarfile.open(root/'build'/'lucide-static-0.468.0.tgz','r:gz') as package:
    for key, name in mapping.items():
        svg=ET.fromstring(package.extractfile('package/icons/'+name+'.svg').read())
        parts=[]
        for item in svg:
            item.tag=item.tag.split('}')[-1]
            if item.tag not in {'path','circle','rect','line','polygon','polyline','ellipse'}:
                raise ValueError(name)
            parts.append(ET.tostring(item,encoding='unicode'))
        icons[key]=''.join(parts)
    license_path=next(n for n in package.getnames() if n.lower() in ['package/license','package/license.txt','package/license.md'])
    (root/'game'/'Lucide-LICENSE.txt').write_bytes(package.extractfile(license_path).read())
(root/'game'/'icons.js').write_text('// Generated from lucide-static 0.468.0. See Lucide-LICENSE.txt.\nconst symbols='+
    json.dumps(icons,ensure_ascii=True,indent=1)+';\n',encoding='utf-8')
print(len(icons), 'local icons')
