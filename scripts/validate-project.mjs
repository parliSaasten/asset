import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const require=createRequire(import.meta.url);const ts=require("typescript");const root=process.cwd();
const required=["app/actions.ts","lib/auth.ts","lib/data.ts","supabase/migrations/001_assetflow.sql","supabase/migrations/002_saas_multitenant.sql","supabase/migrations/003_internal_asset_management.sql","supabase/migrations/004_internal_operations.sql","supabase/migrations/005_uat_operational_fixes.sql","supabase/migrations/006_asset_ui_photo_crud.sql","components/asset-photo-picker.tsx","components/employee-photo-picker.tsx","app/api/employees/[id]/photo/route.ts","supabase/migrations/007_employee_photos.sql","app/api/health/route.ts","supabase/showcase_seed.sql","docs/DEMO_DATA.md"];
for(const rel of required){if(!fs.existsSync(path.join(root,rel)))throw new Error(`Missing required file: ${rel}`)}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const files=[...walk(path.join(root,"app")),...walk(path.join(root,"components")),...walk(path.join(root,"lib")),path.join(root,"proxy.ts"),path.join(root,"next.config.mjs")].filter(f=>/\.tsx?$/.test(f));let errors=[];
for(const file of files){const src=fs.readFileSync(file,"utf8");const r=ts.transpileModule(src,{fileName:file,compilerOptions:{jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},reportDiagnostics:true});for(const d of r.diagnostics??[]){if(d.category===ts.DiagnosticCategory.Error){const msg=ts.flattenDiagnosticMessageText(d.messageText," ");errors.push(`${path.relative(root,file)}: ${msg}`)}}}
const pkg=JSON.parse(fs.readFileSync(path.join(root,"package.json"),"utf8"));if(pkg.version!=="3.6.0")errors.push("package version must be 3.6.0");
if(errors.length){console.error(errors.join("\n"));process.exit(1)}console.log(`AssetFlow project integrity OK. Parsed ${files.length} TypeScript/TSX files.`);
