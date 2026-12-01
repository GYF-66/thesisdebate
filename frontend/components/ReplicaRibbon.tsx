'use client'
import { useState } from 'react'
import type { Editor } from '@tiptap/react'
import { ArrowLeft, Bold, Download, FilePlus2, FileUp, Italic, List, ListOrdered, Minus, Plus, Redo2, Save, ScanLine, Search, Table, Type, Undo2, Underline } from 'lucide-react'
type Props={editor:Editor|null;name:string;busy:boolean;onHome:()=>void;onSave:()=>void;onImport:()=>void;onNew:()=>void;onExport:()=>void;onLayout:()=>void;onTemplates:()=>void;onReview:()=>void;onScan:()=>void;onZoom:(v:number)=>void;zoom:number}
const TABS = ['文件','开始','插入','布局','引用','审阅','视图','帮助'] as const
type Tab = typeof TABS[number]

/* Compact single-row editor toolbar: tabs on the left, tools for the active tab inline, search and export on the right. */
export default function ReplicaRibbon(p:Props){
  const [tab,setTab]=useState<Tab>('开始'),[search,setSearch]=useState(''),[notice,setNotice]=useState('')
  function find(){if(!p.editor||!search.trim())return;let located=false;p.editor.state.doc.descendants((node,pos)=>{if(located||!node.isText)return;const index=node.text?.indexOf(search)??-1;if(index>=0){p.editor!.chain()?.focus().setTextSelection({from:pos+index,to:pos+index+search.length}).scrollIntoView().run();located=true}});setNotice(located?'已定位匹配内容':'正文中未找到匹配内容')}
  const chain=()=>p.editor?.chain()?.focus()
  return <div className="rep-ribbon">
    <div className="rep-editor-menu" role="tablist" aria-label="编辑工具">
      <button aria-label="返回工作台" title="返回工作台" onClick={p.onHome}><ArrowLeft/></button>
      {TABS.map(item=><button role="tab" aria-selected={tab===item} className={tab===item?'active':''} key={item} onClick={()=>setTab(item)}>{item}</button>)}
    </div>
    <div className="rep-ribbon-tools">
      {tab==='文件'?<><button onClick={p.onImport} disabled={p.busy}><FileUp/>导入文档</button><button onClick={p.onNew} disabled={p.busy}><FilePlus2/>新建文稿</button><button onClick={p.onSave} disabled={p.busy}><Save/>保存</button><button onClick={p.onExport} disabled={p.busy}><Download/>预览与导出</button></>:tab==='开始'?<>
        <div className="ribbon-group"><button aria-label="撤销编辑" title="撤销" disabled={p.busy} onClick={()=>chain()?.undo().run()}><Undo2/></button><button aria-label="重做编辑" title="重做" disabled={p.busy} onClick={()=>chain()?.redo().run()}><Redo2/></button></div>
        <div className="ribbon-group"><button aria-label="加粗" title="加粗" disabled={p.busy} onClick={()=>chain()?.toggleBold().run()}><Bold/></button><button aria-label="斜体" title="斜体" disabled={p.busy} onClick={()=>chain()?.toggleItalic().run()}><Italic/></button><button aria-label="下划线" title="下划线" disabled={p.busy} onClick={()=>chain()?.toggleUnderline().run()}><Underline/></button></div>
        <div className="ribbon-group"><button aria-label="项目符号" title="项目符号" disabled={p.busy} onClick={()=>chain()?.toggleBulletList().run()}><List/></button><button aria-label="编号列表" title="编号列表" disabled={p.busy} onClick={()=>chain()?.toggleOrderedList().run()}><ListOrdered/></button></div>
        <div className="ribbon-group ribbon-styles"><button title="正文" disabled={p.busy} onClick={()=>chain()?.setParagraph().run()}>正文</button>{[1,2,3].map(level=><button key={level} title={'标题 '+level} disabled={p.busy} onClick={()=>chain()?.toggleHeading({level:level as 1|2|3}).run()}>H{level}</button>)}</div>
        <div className="ribbon-group"><button aria-label="字体与字号" title="字体与字号" onClick={p.onLayout}><Type/></button></div>
      </>:tab==='插入'?<><button onClick={()=>chain()?.insertTable({rows:3,cols:3,withHeaderRow:true}).run()} disabled={p.busy}><Table/>表格</button><button onClick={()=>{document.querySelector<HTMLInputElement>('.formula-bar input')?.focus();document.querySelector('.formula-bar')?.scrollIntoView({block:'center'})}}>公式</button><button onClick={()=>chain()?.setHorizontalRule().run()} disabled={p.busy}><Minus/>分隔线</button></>:tab==='布局'?<><button onClick={p.onLayout}><Type/>字体、行距与页边距</button><button onClick={p.onTemplates}>学校模板</button></>:tab==='引用'?<><button onClick={p.onTemplates}>选择引用规范</button><button onClick={p.onScan} disabled={p.busy}><ScanLine/>检查参考文献</button></>:tab==='审阅'?<><button onClick={p.onScan} disabled={p.busy}><ScanLine/>运行格式扫描</button><button onClick={p.onReview}>查看修订建议</button></>:tab==='视图'?<><button aria-label="缩小页面" title="缩小" onClick={()=>p.onZoom(Math.max(.6,p.zoom-.1))}><Minus/></button><span className="ribbon-zoom">{Math.round(p.zoom*100)}%</span><button aria-label="放大页面" title="放大" onClick={()=>p.onZoom(Math.min(1.4,p.zoom+.1))}><Plus/></button><button onClick={()=>p.onZoom(1)}>实际大小</button></>:<p className="ribbon-help">导入或编辑文稿 → 选择学校规范 → 运行格式扫描 → 确认修订 → 预览与导出。</p>}
    </div>
    <div className="rep-ribbon-end">
      <label className="rep-ribbon-search"><Search/><input aria-label="查找正文" value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')find()}} placeholder="查找正文"/><button aria-label="查找" title="查找" onClick={find}>查找</button></label>
      {notice&&<span className="rep-ribbon-notice" role="status">{notice}</span>}
      <button className="rep-blue-button" onClick={p.onExport} disabled={p.busy}><Download/>导出</button>
    </div>
  </div>
}
