"""Bygger genvägen som läser Apple Hälsa och lämnar proverna till trädgården.
Historiken: python3 bygg.py ut.shortcut historik (frågar efter en månad varje gång den körs)
Kör: python3 bygg.py ut.shortcut && shortcuts sign --mode anyone --input ut.shortcut --output ../../Tradgarden.shortcut
Filen innehåller ingen nyckel: den frågas efter när genvägen läggs till."""
import plistlib,sys,uuid
URLEN='https://tradgarden-halsa.tomairaksinen.workers.dev/lamna'
HIST=sys.argv[2:]==['historik'];DAGAR='3'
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
        # 1003 är mellan två datum, 1001 de senaste dagarna
        {'Bounded':True,'Operator':1003,'Property':'Start Date','Removable':False,'Values':{'Date':bilaga(ut(fore,'Adjusted Date')),'AnotherDate':bilaga(ut(efter,'Adjusted Date')),'Unit':4}}if HIST else
        {'Bounded':True,'Operator':1001,'Property':'Start Date','Removable':False,'Values':{'Number':DAGAR,'Unit':16}}]},'WFSerializationType':'WFContentPredicateTableTemplate'})
def detalj(h,namn,datum=False):
    u=steg('properties.health.quantity',WFContentItemPropertyName=namn,WFInput=bilaga(ut(h,'Health Samples')))
    return text(ut(u,namn,**(ISO if datum else{})))
def skicka(falt):
    u=steg('downloadurl',WFURL=URLEN,WFHTTPMethod='POST',ShowHeaders=True,WFHTTPHeaders=ordbok([('Authorization',text('Bearer ',ut(nyckel,'Text')))]),WFHTTPBodyType='JSON',WFJSONValues=ordbok([('nu',text({'Type':'CurrentDate',**ISO}))]+([('manad',text(ut(forsta,'Adjusted Date',**ISO)))] if HIST else [])+falt))
    steg('notification',WFNotificationActionTitle='Trädgården',WFNotificationActionBody=text(ut(u,'Contents of URL')),WFNotificationActionSound=False)
steg('comment',WFCommentActionText='Lämnar sömn, motion och Andas från Hälsa till Trädgården. Nyckeln skapas i Trädgården under ⋯ och Apple Hälsa.')
nyckel=steg('gettext',WFTextActionText='');fraga=len(A)-1
if HIST:
    # Månaden, med en dag före: natten till den 1:a börjar kvällen innan. Mottagaren räknar bara månadens egna dagar.
    flytta=lambda d,**x:steg('adjustdate',WFDate=text(d),**x);langd=lambda n,e:{'Value':{'Magnitude':n,'Unit':e},'WFSerializationType':'WFQuantityFieldValue'}
    vald=steg('ask',WFAskActionPrompt='Vilken månad? Välj en dag i den.',WFInputType='Date')
    forsta=flytta(ut(vald,'Provided Input'),WFAdjustOperation='Get Start of Month')
    fore=flytta(ut(forsta,'Adjusted Date'),WFAdjustOperation='Subtract',WFDuration=langd('1','days'))
    efter=flytta(ut(forsta,'Adjusted Date'),WFAdjustOperation='Add',WFDuration=langd('1','months'))
S=lambda s:[('somnStart',detalj(s,'Start Date',1)),('somnSlut',detalj(s,'End Date',1)),('somnVarde',detalj(s,'Value'))]
s=hitta('Sleep')
if HIST:skicka(S(s));s=None # långa listor skickas var för sig
m=hitta('Exercise Time')
M=[('motionStart',detalj(m,'Start Date',1)),('motionVarde',detalj(m,'Value'))]
if HIST:skicka(M)
a=hitta('Mindful Session');N=[('andasStart',detalj(a,'Start Date',1)),('andasKalla',detalj(a,'Source'))]
skicka(N if HIST else S(s)+M+N) # till vardags allt på en gång, så att det blir en enda notis
plistlib.dump({'WFWorkflowActions':A,'WFWorkflowClientVersion':'4046.0.2','WFWorkflowHasOutputFallback':False,'WFWorkflowHasShortcutInputVariables':False,'WFWorkflowIcon':{'WFWorkflowIconGlyphNumber':59511,'WFWorkflowIconStartColor':4292093695},
 'WFWorkflowImportQuestions':[{'ActionIndex':fraga,'Category':'Parameter','DefaultValue':'','ParameterKey':'WFTextActionText','Text':'Klistra in nyckeln från Trädgården'}],
 'WFWorkflowInputContentItemClasses':[],'WFWorkflowMinimumClientVersion':900,'WFWorkflowMinimumClientVersionString':'900','WFWorkflowName':'Trädgården historik' if HIST else 'Trädgården','WFWorkflowOutputContentItemClasses':[],'WFWorkflowTypes':[]},open(sys.argv[1],'wb'),fmt=plistlib.FMT_BINARY)
