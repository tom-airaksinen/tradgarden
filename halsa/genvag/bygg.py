"""Bygger genvägen som läser Apple Hälsa och lämnar proverna till trädgården.
Historiken: python3 bygg.py ut.shortcut 160 2026-08-01 (dagar bakåt, första dagen som räknas)
Kör: python3 bygg.py ut.shortcut && shortcuts sign --mode anyone --input ut.shortcut --output ../../Tradgarden.shortcut
Filen innehåller ingen nyckel: den frågas efter när genvägen läggs till."""
import plistlib,sys,uuid
URLEN='https://tradgarden-halsa.tomairaksinen.workers.dev/lamna'
DAGAR=sys.argv[2] if len(sys.argv)>2 else '3';FRAN=sys.argv[3] if len(sys.argv)>3 else None
A=[];ny=lambda:str(uuid.uuid4()).upper();T='\ufffc'
def steg(i,**p):
    u=ny();A.append({'WFWorkflowActionIdentifier':'is.workflow.actions.'+i,'WFWorkflowActionParameters':{'UUID':u,**p}});return u
def ut(u,namn,**x):return{'Type':'ActionOutput','OutputUUID':u,'OutputName':namn,**x}
bilaga=lambda v:{'Value':v,'WFSerializationType':'WFTextTokenAttachment'}
def text(*d):
    s='';b={}
    for x in d:
        if isinstance(x,dict):b['{%d, 1}'%len(s)]=x;s+=T
        else:s+=x
    return{'Value':{'string':s,**({'attachmentsByRange':b}if b else{})},'WFSerializationType':'WFTextTokenString'}
ISO={'Aggrandizements':[{'Type':'WFDateFormatVariableAggrandizement','WFDateFormatStyle':'ISO 8601','WFISO8601IncludeTime':True}]}
ordbok=lambda l:{'Value':{'WFDictionaryFieldValueItems':[{'WFItemType':0,'WFKey':text(k),'WFValue':v}for k,v in l]},'WFSerializationType':'WFDictionaryFieldValue'}
# Typen ska vara Genvägars interna namn, inte det som visas i listan. Fel namn ger inget fel, bara noll träffar.
# Namnen är hämtade ur macOS egen kod 2026-12-25: Exercise Time (visas som Exercise Minutes), Mindful Session (Mindful Minutes).
def hitta(typ):
    return steg('filter.health.quantity',WFContentItemFilter={'Value':{'WFActionParameterFilterPrefix':1,'WFContentPredicateBoundedDate':False,'WFActionParameterFilterTemplates':[
        {'Bounded':True,'Operator':4,'Property':'Type','Removable':False,'Values':{'Enumeration':{'Value':typ,'WFSerializationType':'WFStringSubstitutableState'}}},
        {'Bounded':True,'Operator':1001,'Property':'Start Date','Removable':False,'Values':{'Number':DAGAR,'Unit':16}}]},'WFSerializationType':'WFContentPredicateTableTemplate'})
def detalj(h,namn,datum=False):
    u=steg('properties.health.quantity',WFContentItemPropertyName=namn,WFInput=bilaga(ut(h,'Health Samples')))
    return text(ut(u,namn,**(ISO if datum else{})))
def skicka(falt):
    u=steg('downloadurl',WFURL=URLEN,WFHTTPMethod='POST',ShowHeaders=True,WFHTTPHeaders=ordbok([('Authorization',text('Bearer ',ut(nyckel,'Text')))]),WFHTTPBodyType='JSON',WFJSONValues=ordbok([('nu',text({'Type':'CurrentDate',**ISO}))]+([('fran',text(FRAN))] if FRAN else [])+falt))
    steg('notification',WFNotificationActionTitle='Trädgården',WFNotificationActionBody=text(ut(u,'Contents of URL')),WFNotificationActionSound=False)
steg('comment',WFCommentActionText='Lämnar sömn, motion och Andas från Hälsa till Trädgården. Nyckeln skapas i Trädgården under ⋯ och Apple Hälsa.')
nyckel=steg('gettext',WFTextActionText='');fraga=len(A)-1
S=lambda s:[('somnStart',detalj(s,'Start Date',1)),('somnSlut',detalj(s,'End Date',1)),('somnVarde',detalj(s,'Value'))]
s=hitta('Sleep')
if FRAN:skicka(S(s));s=None # långa listor skickas var för sig
m=hitta('Exercise Time')
skicka((S(s) if s else [])+[('motionStart',detalj(m,'Start Date',1)),('motionVarde',detalj(m,'Value'))])
# Andas för sig och sist: skulle Apple ha döpt om typen har resten ändå kommit fram.
a=hitta('Mindful Session');skicka([('andasStart',detalj(a,'Start Date',1)),('andasKalla',detalj(a,'Source'))])
plistlib.dump({'WFWorkflowActions':A,'WFWorkflowClientVersion':'4046.0.2','WFWorkflowHasOutputFallback':False,'WFWorkflowHasShortcutInputVariables':False,'WFWorkflowIcon':{'WFWorkflowIconGlyphNumber':59511,'WFWorkflowIconStartColor':4292093695},
 'WFWorkflowImportQuestions':[{'ActionIndex':fraga,'Category':'Parameter','DefaultValue':'','ParameterKey':'WFTextActionText','Text':'Klistra in nyckeln från Trädgården'}],
 'WFWorkflowInputContentItemClasses':[],'WFWorkflowMinimumClientVersion':900,'WFWorkflowMinimumClientVersionString':'900','WFWorkflowName':'Trädgården historik' if FRAN else 'Trädgården','WFWorkflowOutputContentItemClasses':[],'WFWorkflowTypes':[]},open(sys.argv[1],'wb'),fmt=plistlib.FMT_BINARY)
