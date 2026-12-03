export default function Loading(){return <div className="page-skeleton"><div/><div/><section>{Array.from({length:4}).map((_,i)=><i key={i}/>)}</section><article/></div>}
