"""Compare archived public SSR content with a fresh local Next build, without network.
Usage: python3 compare_web_evidence.py WEB_EVIDENCE_DIR OUTPUT_JSON
This is rendered-server text/link comparison, not client interaction or source parity.
"""
import hashlib,json,re,sys
from html.parser import HTMLParser
from pathlib import Path

class Content(HTMLParser):
    def __init__(self):
        super().__init__();self.body=False;self.skip=0;self.text=[];self.links=[]
    def handle_starttag(self,tag,attrs):
        if tag=='body':self.body=True
        if tag in ('script','style','noscript'):self.skip+=1
        if self.body and not self.skip and tag=='a':
            href=dict(attrs).get('href')
            if href:self.links.append(href)
    def handle_endtag(self,tag):
        if tag in ('script','style','noscript'):self.skip=max(0,self.skip-1)
        if tag=='body':self.body=False
    def handle_data(self,data):
        if self.body and not self.skip:
            text=re.sub(r'\s+',' ',data).strip()
            if text:self.text.append(text)
def content(path):
    parser=Content();parser.feed(path.read_text());return ' '.join(parser.text),sorted(set(parser.links))
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def main():
    evidence,out=map(Path,sys.argv[1:]);root=Path(__file__).resolve().parents[3]
    routes={'homepage.html':'index.html','demo.html':'demo.html','demo_dashboard.html':'demo/dashboard.html','demo_training.html':'demo/training.html','demo_coach.html':'demo/coach.html','demo_history.html':'demo/history.html','demo_plan.html':'demo/plan.html','fitcheck-coach.html':'fitcheck-coach.html','mobile-privacy.html':'mobile-privacy.html','mobile-support.html':'mobile-support.html'}
    pages=[]
    for archived,built in routes.items():
        old=evidence/archived;new=root/'.next/server/app'/built
        if not old.exists() or not new.exists():
            pages.append({'archived':archived,'built':built,'available':False});continue
        ot,ol=content(old);nt,nl=content(new)
        pages.append({'archived':archived,'built':built,'available':True,'archiveSha256':sha(old),'localHtmlSha256':sha(new),'serverTextMatches':ot==nt,'linksMatch':ol==nl,'archivedTextChars':len(ot),'localTextChars':len(nt),'archivedOnlyLinks':sorted(set(ol)-set(nl)),'localOnlyLinks':sorted(set(nl)-set(ol))})
    provenance=json.loads((evidence/'source-provenance.json').read_text())
    files=[{'path':f['path'],'recoveredSha256':f['sha256'],'currentSha256':sha(root/f['path']),'matchesRecoveredSource':sha(root/f['path'])==f['sha256']} for f in provenance['files']]
    report={'date':'2026-12-05','scope':'Archived public server-rendered text/links and four recovered source files. Excludes hydration, CSS/layout equivalence, client behavior, private routes and unavailable deployed server source.','deployedSourceAccess':'Vercel source viewer requested login on December 5; complete source comparison pending authentication.','files':files,'pages':pages}
    out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps({'sourceMatches':sum(f['matchesRecoveredSource'] for f in files),'sourceCompared':len(files),'pagesCompared':sum(p['available'] for p in pages),'serverTextMatches':sum(p.get('serverTextMatches',False) for p in pages),'linksMatch':sum(p.get('linksMatch',False) for p in pages)}))
if __name__=='__main__':main()
