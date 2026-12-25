import React,{createContext,useContext,useEffect,useMemo,useState} from 'react';
import translations from './translations.json';
const Context=createContext(null);
const languages=['en','hi','pa'];
export function translate(value,language='en'){
 if(value&&typeof value==='object')return value[language]?.trim()||value.en||'';
 if(typeof value!=='string'||language==='en')return value;
 const key=value.trim();const result=translations[key]?.[language];
 return result?value.replace(key,result):value;
}
export function LanguageProvider({children}){
 const [language,setLanguage]=useState(()=>{try{const saved=localStorage.getItem('manoj-language');return languages.includes(saved)?saved:'en'}catch{return 'en'}});
 useEffect(()=>{
  document.documentElement.lang=language;
  try{localStorage.setItem('manoj-language',language)}catch{}
 },[language]);
 const value=useMemo(()=>({language,setLanguage,t:text=>translate(text,language)}),[language]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useI18n=()=>useContext(Context);
export function LanguageSwitcher(){
 const {language,setLanguage}=useI18n();
 return <div className="language-bar"><div className="language-inner"><span className="language-label">Language / भाषा / ਭਾਸ਼ਾ</span><div className="language-options" role="group" aria-label="Website language / वेबसाइट की भाषा / ਵੈੱਬਸਾਈਟ ਦੀ ਭਾਸ਼ਾ">{[{id:'en',label:'English'},{id:'hi',label:'हिन्दी'},{id:'pa',label:'ਪੰਜਾਬੀ'}].map(item=><button type="button" key={item.id} lang={item.id} className={language===item.id?'selected':''} aria-pressed={language===item.id} onClick={()=>setLanguage(item.id)}>{item.label}</button>)}</div></div></div>;
}
