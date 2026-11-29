import{u as be,j as l}from"./index-Gu8I8ar4.js";import{r as I,I as ye,J as Ce,U as Ee,K as xe,O as we,A as Ae,H as Ie,p as $e,P as Ne,Q as Oe}from"./lucide-vendor-DlgYtwmu.js";import"./recharts-vendor-BV5NmB9R.js";var Y;(function(e){e.STRING="string",e.NUMBER="number",e.INTEGER="integer",e.BOOLEAN="boolean",e.ARRAY="array",e.OBJECT="object"})(Y||(Y={}));/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Q;(function(e){e.LANGUAGE_UNSPECIFIED="language_unspecified",e.PYTHON="python"})(Q||(Q={}));var z;(function(e){e.OUTCOME_UNSPECIFIED="outcome_unspecified",e.OUTCOME_OK="outcome_ok",e.OUTCOME_FAILED="outcome_failed",e.OUTCOME_DEADLINE_EXCEEDED="outcome_deadline_exceeded"})(z||(z={}));/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const V=["user","model","function","system"];var J;(function(e){e.HARM_CATEGORY_UNSPECIFIED="HARM_CATEGORY_UNSPECIFIED",e.HARM_CATEGORY_HATE_SPEECH="HARM_CATEGORY_HATE_SPEECH",e.HARM_CATEGORY_SEXUALLY_EXPLICIT="HARM_CATEGORY_SEXUALLY_EXPLICIT",e.HARM_CATEGORY_HARASSMENT="HARM_CATEGORY_HARASSMENT",e.HARM_CATEGORY_DANGEROUS_CONTENT="HARM_CATEGORY_DANGEROUS_CONTENT"})(J||(J={}));var X;(function(e){e.HARM_BLOCK_THRESHOLD_UNSPECIFIED="HARM_BLOCK_THRESHOLD_UNSPECIFIED",e.BLOCK_LOW_AND_ABOVE="BLOCK_LOW_AND_ABOVE",e.BLOCK_MEDIUM_AND_ABOVE="BLOCK_MEDIUM_AND_ABOVE",e.BLOCK_ONLY_HIGH="BLOCK_ONLY_HIGH",e.BLOCK_NONE="BLOCK_NONE"})(X||(X={}));var Z;(function(e){e.HARM_PROBABILITY_UNSPECIFIED="HARM_PROBABILITY_UNSPECIFIED",e.NEGLIGIBLE="NEGLIGIBLE",e.LOW="LOW",e.MEDIUM="MEDIUM",e.HIGH="HIGH"})(Z||(Z={}));var ee;(function(e){e.BLOCKED_REASON_UNSPECIFIED="BLOCKED_REASON_UNSPECIFIED",e.SAFETY="SAFETY",e.OTHER="OTHER"})(ee||(ee={}));var j;(function(e){e.FINISH_REASON_UNSPECIFIED="FINISH_REASON_UNSPECIFIED",e.STOP="STOP",e.MAX_TOKENS="MAX_TOKENS",e.SAFETY="SAFETY",e.RECITATION="RECITATION",e.LANGUAGE="LANGUAGE",e.OTHER="OTHER"})(j||(j={}));var te;(function(e){e.TASK_TYPE_UNSPECIFIED="TASK_TYPE_UNSPECIFIED",e.RETRIEVAL_QUERY="RETRIEVAL_QUERY",e.RETRIEVAL_DOCUMENT="RETRIEVAL_DOCUMENT",e.SEMANTIC_SIMILARITY="SEMANTIC_SIMILARITY",e.CLASSIFICATION="CLASSIFICATION",e.CLUSTERING="CLUSTERING"})(te||(te={}));var ne;(function(e){e.MODE_UNSPECIFIED="MODE_UNSPECIFIED",e.AUTO="AUTO",e.ANY="ANY",e.NONE="NONE"})(ne||(ne={}));var ie;(function(e){e.MODE_UNSPECIFIED="MODE_UNSPECIFIED",e.MODE_DYNAMIC="MODE_DYNAMIC"})(ie||(ie={}));/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class C extends Error{constructor(n){super(`[GoogleGenerativeAI Error]: ${n}`)}}class T extends C{constructor(n,t){super(n),this.response=t}}class fe extends C{constructor(n,t,i,s){super(n),this.status=t,this.statusText=i,this.errorDetails=s}}class S extends C{}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _e="https://generativelanguage.googleapis.com",Se="v1beta",Re="0.21.0",Me="genai-js";var R;(function(e){e.GENERATE_CONTENT="generateContent",e.STREAM_GENERATE_CONTENT="streamGenerateContent",e.COUNT_TOKENS="countTokens",e.EMBED_CONTENT="embedContent",e.BATCH_EMBED_CONTENTS="batchEmbedContents"})(R||(R={}));class Pe{constructor(n,t,i,s,a){this.model=n,this.task=t,this.apiKey=i,this.stream=s,this.requestOptions=a}toString(){var n,t;const i=((n=this.requestOptions)===null||n===void 0?void 0:n.apiVersion)||Se;let a=`${((t=this.requestOptions)===null||t===void 0?void 0:t.baseUrl)||_e}/${i}/${this.model}:${this.task}`;return this.stream&&(a+="?alt=sse"),a}}function Te(e){const n=[];return e!=null&&e.apiClient&&n.push(e.apiClient),n.push(`${Me}/${Re}`),n.join(" ")}async function ke(e){var n;const t=new Headers;t.append("Content-Type","application/json"),t.append("x-goog-api-client",Te(e.requestOptions)),t.append("x-goog-api-key",e.apiKey);let i=(n=e.requestOptions)===null||n===void 0?void 0:n.customHeaders;if(i){if(!(i instanceof Headers))try{i=new Headers(i)}catch(s){throw new S(`unable to convert customHeaders value ${JSON.stringify(i)} to Headers: ${s.message}`)}for(const[s,a]of i.entries()){if(s==="x-goog-api-key")throw new S(`Cannot set reserved header name ${s}`);if(s==="x-goog-api-client")throw new S(`Header name ${s} can only be set using the apiClient field`);t.append(s,a)}}return t}async function De(e,n,t,i,s,a){const r=new Pe(e,n,t,i,a);return{url:r.toString(),fetchOptions:Object.assign(Object.assign({},Be(a)),{method:"POST",headers:await ke(r),body:s})}}async function B(e,n,t,i,s,a={},r=fetch){const{url:d,fetchOptions:g}=await De(e,n,t,i,s,a);return je(d,g,r)}async function je(e,n,t=fetch){let i;try{i=await t(e,n)}catch(s){Le(s,e)}return i.ok||await Fe(i,e),i}function Le(e,n){let t=e;throw e instanceof fe||e instanceof S||(t=new C(`Error fetching from ${n.toString()}: ${e.message}`),t.stack=e.stack),t}async function Fe(e,n){let t="",i;try{const s=await e.json();t=s.error.message,s.error.details&&(t+=` ${JSON.stringify(s.error.details)}`,i=s.error.details)}catch{}throw new fe(`Error fetching from ${n.toString()}: [${e.status} ${e.statusText}] ${t}`,e.status,e.statusText,i)}function Be(e){const n={};if((e==null?void 0:e.signal)!==void 0||(e==null?void 0:e.timeout)>=0){const t=new AbortController;(e==null?void 0:e.timeout)>=0&&setTimeout(()=>t.abort(),e.timeout),e!=null&&e.signal&&e.signal.addEventListener("abort",()=>{t.abort()}),n.signal=t.signal}return n}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function K(e){return e.text=()=>{if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&console.warn(`This response had ${e.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),H(e.candidates[0]))throw new T(`${_(e)}`,e);return Ge(e)}else if(e.promptFeedback)throw new T(`Text not available. ${_(e)}`,e);return""},e.functionCall=()=>{if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&console.warn(`This response had ${e.candidates.length} candidates. Returning function calls from the first candidate only. Access response.candidates directly to use the other candidates.`),H(e.candidates[0]))throw new T(`${_(e)}`,e);return console.warn("response.functionCall() is deprecated. Use response.functionCalls() instead."),oe(e)[0]}else if(e.promptFeedback)throw new T(`Function call not available. ${_(e)}`,e)},e.functionCalls=()=>{if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&console.warn(`This response had ${e.candidates.length} candidates. Returning function calls from the first candidate only. Access response.candidates directly to use the other candidates.`),H(e.candidates[0]))throw new T(`${_(e)}`,e);return oe(e)}else if(e.promptFeedback)throw new T(`Function call not available. ${_(e)}`,e)},e}function Ge(e){var n,t,i,s;const a=[];if(!((t=(n=e.candidates)===null||n===void 0?void 0:n[0].content)===null||t===void 0)&&t.parts)for(const r of(s=(i=e.candidates)===null||i===void 0?void 0:i[0].content)===null||s===void 0?void 0:s.parts)r.text&&a.push(r.text),r.executableCode&&a.push("\n```"+r.executableCode.language+`
`+r.executableCode.code+"\n```\n"),r.codeExecutionResult&&a.push("\n```\n"+r.codeExecutionResult.output+"\n```\n");return a.length>0?a.join(""):""}function oe(e){var n,t,i,s;const a=[];if(!((t=(n=e.candidates)===null||n===void 0?void 0:n[0].content)===null||t===void 0)&&t.parts)for(const r of(s=(i=e.candidates)===null||i===void 0?void 0:i[0].content)===null||s===void 0?void 0:s.parts)r.functionCall&&a.push(r.functionCall);if(a.length>0)return a}const He=[j.RECITATION,j.SAFETY,j.LANGUAGE];function H(e){return!!e.finishReason&&He.includes(e.finishReason)}function _(e){var n,t,i;let s="";if((!e.candidates||e.candidates.length===0)&&e.promptFeedback)s+="Response was blocked",!((n=e.promptFeedback)===null||n===void 0)&&n.blockReason&&(s+=` due to ${e.promptFeedback.blockReason}`),!((t=e.promptFeedback)===null||t===void 0)&&t.blockReasonMessage&&(s+=`: ${e.promptFeedback.blockReasonMessage}`);else if(!((i=e.candidates)===null||i===void 0)&&i[0]){const a=e.candidates[0];H(a)&&(s+=`Candidate was blocked due to ${a.finishReason}`,a.finishMessage&&(s+=`: ${a.finishMessage}`))}return s}function L(e){return this instanceof L?(this.v=e,this):new L(e)}function Ue(e,n,t){if(!Symbol.asyncIterator)throw new TypeError("Symbol.asyncIterator is not defined.");var i=t.apply(e,n||[]),s,a=[];return s={},r("next"),r("throw"),r("return"),s[Symbol.asyncIterator]=function(){return this},s;function r(f){i[f]&&(s[f]=function(h){return new Promise(function(v,E){a.push([f,h,v,E])>1||d(f,h)})})}function d(f,h){try{g(i[f](h))}catch(v){u(a[0][3],v)}}function g(f){f.value instanceof L?Promise.resolve(f.value.v).then(o,w):u(a[0][2],f)}function o(f){d("next",f)}function w(f){d("throw",f)}function u(f,h){f(h),a.shift(),a.length&&d(a[0][0],a[0][1])}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const se=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;function We(e){const n=e.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),t=Ye(n),[i,s]=t.tee();return{stream:Ke(i),response:qe(s)}}async function qe(e){const n=[],t=e.getReader();for(;;){const{done:i,value:s}=await t.read();if(i)return K(Qe(n));n.push(s)}}function Ke(e){return Ue(this,arguments,function*(){const t=e.getReader();for(;;){const{value:i,done:s}=yield L(t.read());if(s)break;yield yield L(K(i))}})}function Ye(e){const n=e.getReader();return new ReadableStream({start(i){let s="";return a();function a(){return n.read().then(({value:r,done:d})=>{if(d){if(s.trim()){i.error(new C("Failed to parse stream"));return}i.close();return}s+=r;let g=s.match(se),o;for(;g;){try{o=JSON.parse(g[1])}catch{i.error(new C(`Error parsing JSON response: "${g[1]}"`));return}i.enqueue(o),s=s.substring(g[0].length),g=s.match(se)}return a()})}}})}function Qe(e){const n=e[e.length-1],t={promptFeedback:n==null?void 0:n.promptFeedback};for(const i of e){if(i.candidates)for(const s of i.candidates){const a=s.index;if(t.candidates||(t.candidates=[]),t.candidates[a]||(t.candidates[a]={index:s.index}),t.candidates[a].citationMetadata=s.citationMetadata,t.candidates[a].groundingMetadata=s.groundingMetadata,t.candidates[a].finishReason=s.finishReason,t.candidates[a].finishMessage=s.finishMessage,t.candidates[a].safetyRatings=s.safetyRatings,s.content&&s.content.parts){t.candidates[a].content||(t.candidates[a].content={role:s.content.role||"user",parts:[]});const r={};for(const d of s.content.parts)d.text&&(r.text=d.text),d.functionCall&&(r.functionCall=d.functionCall),d.executableCode&&(r.executableCode=d.executableCode),d.codeExecutionResult&&(r.codeExecutionResult=d.codeExecutionResult),Object.keys(r).length===0&&(r.text=""),t.candidates[a].content.parts.push(r)}}i.usageMetadata&&(t.usageMetadata=i.usageMetadata)}return t}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ge(e,n,t,i){const s=await B(n,R.STREAM_GENERATE_CONTENT,e,!0,JSON.stringify(t),i);return We(s)}async function pe(e,n,t,i){const a=await(await B(n,R.GENERATE_CONTENT,e,!1,JSON.stringify(t),i)).json();return{response:K(a)}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function me(e){if(e!=null){if(typeof e=="string")return{role:"system",parts:[{text:e}]};if(e.text)return{role:"system",parts:[e]};if(e.parts)return e.role?e:{role:"system",parts:e.parts}}}function F(e){let n=[];if(typeof e=="string")n=[{text:e}];else for(const t of e)typeof t=="string"?n.push({text:t}):n.push(t);return ze(n)}function ze(e){const n={role:"user",parts:[]},t={role:"function",parts:[]};let i=!1,s=!1;for(const a of e)"functionResponse"in a?(t.parts.push(a),s=!0):(n.parts.push(a),i=!0);if(i&&s)throw new C("Within a single message, FunctionResponse cannot be mixed with other type of part in the request for sending chat message.");if(!i&&!s)throw new C("No content is provided for sending chat message.");return i?n:t}function Ve(e,n){var t;let i={model:n==null?void 0:n.model,generationConfig:n==null?void 0:n.generationConfig,safetySettings:n==null?void 0:n.safetySettings,tools:n==null?void 0:n.tools,toolConfig:n==null?void 0:n.toolConfig,systemInstruction:n==null?void 0:n.systemInstruction,cachedContent:(t=n==null?void 0:n.cachedContent)===null||t===void 0?void 0:t.name,contents:[]};const s=e.generateContentRequest!=null;if(e.contents){if(s)throw new S("CountTokensRequest must have one of contents or generateContentRequest, not both.");i.contents=e.contents}else if(s)i=Object.assign(Object.assign({},i),e.generateContentRequest);else{const a=F(e);i.contents=[a]}return{generateContentRequest:i}}function ae(e){let n;return e.contents?n=e:n={contents:[F(e)]},e.systemInstruction&&(n.systemInstruction=me(e.systemInstruction)),n}function Je(e){return typeof e=="string"||Array.isArray(e)?{content:F(e)}:e}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const re=["text","inlineData","functionCall","functionResponse","executableCode","codeExecutionResult"],Xe={user:["text","inlineData"],function:["functionResponse"],model:["text","functionCall","executableCode","codeExecutionResult"],system:["text"]};function Ze(e){let n=!1;for(const t of e){const{role:i,parts:s}=t;if(!n&&i!=="user")throw new C(`First content should be with role 'user', got ${i}`);if(!V.includes(i))throw new C(`Each item should include role field. Got ${i} but valid roles are: ${JSON.stringify(V)}`);if(!Array.isArray(s))throw new C("Content should have 'parts' property with an array of Parts");if(s.length===0)throw new C("Each Content should have at least one part");const a={text:0,inlineData:0,functionCall:0,functionResponse:0,fileData:0,executableCode:0,codeExecutionResult:0};for(const d of s)for(const g of re)g in d&&(a[g]+=1);const r=Xe[i];for(const d of re)if(!r.includes(d)&&a[d]>0)throw new C(`Content with role '${i}' can't contain '${d}' part`);n=!0}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ce="SILENT_ERROR";class et{constructor(n,t,i,s={}){this.model=t,this.params=i,this._requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiKey=n,i!=null&&i.history&&(Ze(i.history),this._history=i.history)}async getHistory(){return await this._sendPromise,this._history}async sendMessage(n,t={}){var i,s,a,r,d,g;await this._sendPromise;const o=F(n),w={safetySettings:(i=this.params)===null||i===void 0?void 0:i.safetySettings,generationConfig:(s=this.params)===null||s===void 0?void 0:s.generationConfig,tools:(a=this.params)===null||a===void 0?void 0:a.tools,toolConfig:(r=this.params)===null||r===void 0?void 0:r.toolConfig,systemInstruction:(d=this.params)===null||d===void 0?void 0:d.systemInstruction,cachedContent:(g=this.params)===null||g===void 0?void 0:g.cachedContent,contents:[...this._history,o]},u=Object.assign(Object.assign({},this._requestOptions),t);let f;return this._sendPromise=this._sendPromise.then(()=>pe(this._apiKey,this.model,w,u)).then(h=>{var v;if(h.response.candidates&&h.response.candidates.length>0){this._history.push(o);const E=Object.assign({parts:[],role:"model"},(v=h.response.candidates)===null||v===void 0?void 0:v[0].content);this._history.push(E)}else{const E=_(h.response);E&&console.warn(`sendMessage() was unsuccessful. ${E}. Inspect response object for details.`)}f=h}),await this._sendPromise,f}async sendMessageStream(n,t={}){var i,s,a,r,d,g;await this._sendPromise;const o=F(n),w={safetySettings:(i=this.params)===null||i===void 0?void 0:i.safetySettings,generationConfig:(s=this.params)===null||s===void 0?void 0:s.generationConfig,tools:(a=this.params)===null||a===void 0?void 0:a.tools,toolConfig:(r=this.params)===null||r===void 0?void 0:r.toolConfig,systemInstruction:(d=this.params)===null||d===void 0?void 0:d.systemInstruction,cachedContent:(g=this.params)===null||g===void 0?void 0:g.cachedContent,contents:[...this._history,o]},u=Object.assign(Object.assign({},this._requestOptions),t),f=ge(this._apiKey,this.model,w,u);return this._sendPromise=this._sendPromise.then(()=>f).catch(h=>{throw new Error(ce)}).then(h=>h.response).then(h=>{if(h.candidates&&h.candidates.length>0){this._history.push(o);const v=Object.assign({},h.candidates[0].content);v.role||(v.role="model"),this._history.push(v)}else{const v=_(h);v&&console.warn(`sendMessageStream() was unsuccessful. ${v}. Inspect response object for details.`)}}).catch(h=>{h.message!==ce&&console.error(h)}),f}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function tt(e,n,t,i){return(await B(n,R.COUNT_TOKENS,e,!1,JSON.stringify(t),i)).json()}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function nt(e,n,t,i){return(await B(n,R.EMBED_CONTENT,e,!1,JSON.stringify(t),i)).json()}async function it(e,n,t,i){const s=t.requests.map(r=>Object.assign(Object.assign({},r),{model:n}));return(await B(n,R.BATCH_EMBED_CONTENTS,e,!1,JSON.stringify({requests:s}),i)).json()}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class le{constructor(n,t,i={}){this.apiKey=n,this._requestOptions=i,t.model.includes("/")?this.model=t.model:this.model=`models/${t.model}`,this.generationConfig=t.generationConfig||{},this.safetySettings=t.safetySettings||[],this.tools=t.tools,this.toolConfig=t.toolConfig,this.systemInstruction=me(t.systemInstruction),this.cachedContent=t.cachedContent}async generateContent(n,t={}){var i;const s=ae(n),a=Object.assign(Object.assign({},this._requestOptions),t);return pe(this.apiKey,this.model,Object.assign({generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,cachedContent:(i=this.cachedContent)===null||i===void 0?void 0:i.name},s),a)}async generateContentStream(n,t={}){var i;const s=ae(n),a=Object.assign(Object.assign({},this._requestOptions),t);return ge(this.apiKey,this.model,Object.assign({generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,cachedContent:(i=this.cachedContent)===null||i===void 0?void 0:i.name},s),a)}startChat(n){var t;return new et(this.apiKey,this.model,Object.assign({generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,cachedContent:(t=this.cachedContent)===null||t===void 0?void 0:t.name},n),this._requestOptions)}async countTokens(n,t={}){const i=Ve(n,{model:this.model,generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,cachedContent:this.cachedContent}),s=Object.assign(Object.assign({},this._requestOptions),t);return tt(this.apiKey,this.model,i,s)}async embedContent(n,t={}){const i=Je(n),s=Object.assign(Object.assign({},this._requestOptions),t);return nt(this.apiKey,this.model,i,s)}async batchEmbedContents(n,t={}){const i=Object.assign(Object.assign({},this._requestOptions),t);return it(this.apiKey,this.model,n,i)}}/**
 * @license
 * Copyright 2024 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ot{constructor(n){this.apiKey=n}getGenerativeModel(n,t){if(!n.model)throw new C("Must provide a model name. Example: genai.getGenerativeModel({ model: 'my-model-name' })");return new le(this.apiKey,n,t)}getGenerativeModelFromCachedContent(n,t,i){if(!n.name)throw new S("Cached content must contain a `name` field.");if(!n.model)throw new S("Cached content must contain a `model` field.");const s=["model","systemInstruction"];for(const r of s)if(t!=null&&t[r]&&n[r]&&(t==null?void 0:t[r])!==n[r]){if(r==="model"){const d=t.model.startsWith("models/")?t.model.replace("models/",""):t.model,g=n.model.startsWith("models/")?n.model.replace("models/",""):n.model;if(d===g)continue}throw new S(`Different value for "${r}" specified in modelParams (${t[r]}) and cachedContent (${n[r]})`)}const a=Object.assign(Object.assign({},t),{model:n.model,tools:n.tools,toolConfig:n.toolConfig,systemInstruction:n.systemInstruction,cachedContent:n});return new le(this.apiKey,a,i)}}const q={},de=1e4;function ue(e,n,t){return new Promise((i,s)=>{const a=setTimeout(()=>s(new Error(`${t} timed out after ${n}ms`)),n);e.then(r=>{clearTimeout(a),i(r)}).catch(r=>{clearTimeout(a),s(r)})})}function st(e){if(!Array.isArray(e)||e.length===0)return[];const n=e.filter(a=>!!(a&&typeof a.content=="string"&&a.content.trim().length>0)).slice(-6).map(a=>({role:a.role==="assistant"?"model":"user",parts:[{text:a.content.trim()}]})),t=n.findIndex(a=>a.role==="user");if(t===-1)return[];const i=n.slice(t),s=[];for(const a of i){const r=s[s.length-1];r&&r.role===a.role?r.parts[0].text=`${r.parts[0].text}
${a.parts[0].text}`:s.push(a)}return s}const he=["gemini-2.5-flash","gemini-2.5-flash-lite","gemini-3.8-flash","gemini-3.5-flash-lite"];async function at(e,n,t,i,s,a,r,d,g){var D,G;const o=(e||"").toLowerCase(),w=!!t.metadata.isUnavailable,u=typeof t.current.pm25=="number"&&Number.isFinite(t.current.pm25)?t.current.pm25:0,f=o.includes("inhaled")||o.includes("particulate")||o.includes("exposure")||o.includes("pm2.5")||o.includes("pm10")||o.includes("pollution")||o.includes("microgram")||o.includes("µg")||o.includes("ug")||o.includes("commute")||o.includes("daily")||o.includes("routine")||o.includes("calculation")||o.includes("reduction")||o.includes("difference")||o.includes("exercise")||o.includes("running")||o.includes("cycling"),h=!!o.match(/\b(drug|pill|tablet|syrup|injection|mg|ml|mcg|prescribed|antibiotic)\b/),E=!!o.match(/\bdose\b/)&&(h||!f);if(!!o.match(/\b(inhaler|puff|dosage|medication|medicine|steroid|albuterol|budecort|foracort)\b/)||!!o.match(/\bdiagnos\w*\b/)||!!o.match(/\bprescri\w*\b/)||!!o.match(/\bwheez\w*\b/)||o.includes("asthma attack")||o.includes("chest pain")||o.includes("chest tightness")||o.includes("shortness of breath")||o.includes("difficulty breathing")||E)return{text:`Medical & Clinical Triage Notice:
BreatheWise AI is an environmental lifestyle and exposure-reduction assistant, NOT a medical diagnostic or clinical prescribing service.

We cannot recommend medication dosages, advise on prescription inhaler adjustments, or diagnose clinical symptoms.

• If you are experiencing acute shortness of breath, continuous wheezing, chest tightness, or declining peak flow, please consult your licensed physician or seek emergency medical care immediately.
• Environmental Safety Advice: ${w?`Live atmospheric readings are currently unavailable for ${t.city}.`:`In ${t.city}, current PM2.5 is ${u} µg/m³ (CPCB NAQI ${t.current.aqi} — ${t.current.aqiCategory}).`} Maintain a sealed indoor envelope with continuous HEPA filtration active, and avoid any outdoor physical exertion.`,source:"Engine response — AI unavailable"};if(w&&!o.includes("mask")&&!o.includes("cpcb")&&!o.includes("plant"))return{text:`Telemetry Unavailable for ${t.city}, ${t.state} (${t.metadata.latitude.toFixed(2)}°N, ${t.metadata.longitude.toFixed(2)}°E):
Live atmospheric measurements are currently unavailable for this location (no fabricated readings are used).

• Retry the live connection in the header, or select a calibrated monitoring station from the location picker for live guidance.
${r?`• Your active scenario context: ${r}`:""}`,source:"Engine response — AI unavailable"};const $="https://breathewise-gemini-proxy.tejdeepreddy015.workers.dev".trim(),N=(a||(q==null?void 0:q.VITE_GEMINI_API_KEY)||"").trim(),x=t.metadata.isLive?`Live Copernicus CAMS (${t.metadata.fetchTimestamp})`:(D=t.metadata.fetchTimestamp)!=null&&D.includes("Cached")?`Cached Copernicus CAMS (${t.metadata.fetchTimestamp})`:`Calibrated Regional Baseline (${t.metadata.fetchTimestamp})`,M=()=>{if(o.includes("day twin")||o.includes("move my workout")||o.includes("cannot change my commute")||o.includes("biggest benefit")||o.includes("original schedule")||o.includes("worth the inconvenience")||o.includes("limitations of this plan")||o.includes("robust")||o.includes("recommendation to change")||o.includes("entered my reading")||o.includes("after i entered")){const A=!!(r&&r.includes("Day Twin"))?r:`City PM2.5 = ${u} µg/m³ (CPCB NAQI ${t.current.aqi}), Diurnal Window = ${i.displayWindow} (${i.statusLabel}).`;return o.includes("robust")?`Day Twin Robustness Assessment (${t.city} — ${x}):
• Situation: Your optimized schedule is stress-tested across up to 9 deterministic perturbations (0.75×–1.25× scaling, ±2h diurnal shifts, 50% contrast flattening, and adverse combined).
• Evidence: ${A}
• Interpretation: Classification (ROBUST / SENSITIVE / FRAGILE) depends on descriptive win counts and whether worst-case downside stays within max(1% of baseline, 0.1 µg). This is a deterministic stress test, not a statistical probability.
• Safety Caveat: WindowSafe sealing (PM2.5 > 60 or O3 > 100 µg/m³) remains enforced across every scenario.`:o.includes("recommendation to change")||o.includes("boundary")||o.includes("entered my reading")?`Day Twin Sensitivity & Observation Anchoring (${t.city}):
• Situation: Shape-based analysis varies diurnal contrast k ∈ [0, 1.5] around the daily mean to find where the primary decision (workout hour + commute mode) flips, while observation anchoring rescales the profile locally via circular 24h decay.
• Evidence: ${A}
• Interpretation: If a morning observation is much lower than the model (ratio f ∈ [0.33×, 3.0×]), morning air may beat midday; otherwise the daytime dispersion window remains safer.
• Safety Caveat: A single user observation adjusts the profile locally and does not establish the full day's error pattern.`:o.includes("limitations")?`Air Day Twin Limitations & Data Provenance (${t.city}):
• Situation: All Day Twin savings are modeled estimates from ${x}, not personal wearable measurements.
• Evidence: ${A}
• Interpretation: Regional CAMS Global 0.4° (~40–45 km) forecasts smooth out hyper-local kerbside exhaust spikes; indoor blocks assume closed concrete infiltration (α = 0.45) and ~78% HEPA steady-state reduction when active.
• Recommended Actions: Treat percentage deltas as directional decision support—use an N95 in heavy traffic even if regional AQI looks moderate.
• Safety Caveat: Always follow physician guidance for asthma or cardiovascular conditions.`:o.includes("cannot change my commute")?`Day Twin Alternative Without Changing Commute (${t.city}):
• Situation: If your transit mode is fixed, two high-leverage levers remain: shifting flexible outdoor exercise into ${i.displayWindow} and wearing an N95 during your commute.
• Evidence: ${A}
• Interpretation: Wearing a fitted N95 on an unchanged commute cuts road-plume particulate intake by ~95%, while enabling indoor HEPA filtration during sleep/home hours cuts overnight α=0.45 infiltration.
• Recommended Actions: Lock your commute block in Day Twin, keep your workout flexible, and select N95 on the commute row to verify the exact µg reduction.`:`Air Day Twin Optimization Brief (${t.city} — ${x}):
• Situation: The Day Twin optimizer minimizes cumulative 24-hour inhaled PM2.5 (µg) without moving fixed work/sleep blocks.
• Evidence: ${A}
• Interpretation: High-intensity outdoor exercise (55 L/min) and open-road commutes (1.30× exhaust plume) dominate daily inhaled dose. Moving flexible outdoor blocks into ${i.displayWindow}, upgrading open transit to AC Metro, and enabling indoor HEPA filtration when outdoor PM2.5 > 30 µg/m³ yield the largest verifiable drops.
• Recommended Actions: Review the "Why This Plan Is Better" attribution cards in Day Twin, or test the "Original Schedule + N95" alternative if you cannot shift times.
• Safety Caveat: Natural window ventilation remains blocked whenever PM2.5 > 60 µg/m³ or O3 > 100 µg/m³.`}if(o.includes("live data")||o.includes("real-time")||o.includes("realtime")||o.includes("source")||o.includes("fresh"))return`Data Provenance & Freshness for ${t.city} (${t.metadata.latitude.toFixed(2)}°N, ${t.metadata.longitude.toFixed(2)}°E):
• Status: ${x}
• Provider: ${t.metadata.provider}
• Standard: ${t.current.aqiStandard}

${t.metadata.isLive?"Current readings reflect live gridded CAMS Global 0.4° (~40–45 km) atmospheric model forecasts and meteorological observations (not local street-level stations).":"Note: Live network telemetry is not active for this snapshot; values reflect cached or calibrated regional baseline data rather than a fresh real-time observation."}`;if(o.includes("why")&&o.includes("aqi")||o.includes("pm2.5 is low")||o.includes("pm25 is low")){const m=t.current.primaryPollutant||"PM2.5";return`Why CPCB NAQI Can Be High Even When PM2.5 Is Moderate/Low:
Under India's Central Pollution Control Board (CPCB) NAQI standard, the overall AQI is the MAXIMUM sub-index across all monitored pollutants (PM2.5, PM10, NO2, SO2, CO, O3) — not an average.

In ${t.city} right now:
• Overall CPCB NAQI: ${t.current.aqi} (${t.current.aqiCategory})
• Dominant Pollutant Driver: ${m}
• Current Readings: PM2.5 = ${u} µg/m³${t.current.pm10!=null?`, PM10 = ${t.current.pm10} µg/m³`:""}${t.current.no2!=null?`, NO2 = ${t.current.no2} µg/m³`:""}${t.current.o3!=null?`, O3 = ${t.current.o3} µg/m³`:""}

Therefore, if coarse dust (PM10), traffic NO2, or ground-level Ozone spikes while fine PM2.5 stays low, the overall NAQI reflects that dominant pollutant.`}if(o.includes("run")||o.includes("jog")||o.includes("exercise")||o.includes("workout")||o.includes("bike")&&o.includes("exercise")){const m=s==="pediatric"?" For children/pediatric lungs (higher breathing rate per kg body weight), restrict high-traffic outdoor exertion.":s==="senior_respiratory"?" For senior or asthmatic airways, keep rescue medication accessible and prefer light, low-traffic timing.":s==="outdoor_athlete"?" For athletes, aerobic exertion multiplies minute ventilation from ~8 L/min up to 55+ L/min.":"";return u>120?`Outdoor Exercise Safety Alert for ${t.city}:
Current PM2.5 is ${u} µg/m³ (CPCB NAQI ${t.current.aqi} — ${t.current.aqiCategory}). Under aerobic exertion, your minute ventilation rises to over 55 L/min, dramatically accelerating micro-particulate intake.${m}

Recommendation: Cancel outdoor cardio workouts today. Shift exercise indoors to a room with HEPA filtration active. Even during the diurnal minimum (${i.displayWindow}), PM2.5 remains hazardous for aerobic respiration.`:`Outdoor Exercise Guidance for ${t.city}:
Current PM2.5 is ${u} µg/m³ (CPCB NAQI ${t.current.aqi} — ${t.current.aqiCategory}).${m} If running or exercising outdoors today, time your session strictly within the diurnal minimum window (${i.displayWindow}) when atmospheric dispersion is greatest. Sensitive individuals and runners should wear a certified N95 respirator to minimize airway irritation.`}const p=t.current.o3,y=typeof p=="number"&&Number.isFinite(p)&&p>100,c=s.replace(/_/g," "),b=s==="pediatric"?"Child / Pediatric lungs inhale more air per kg body weight; limit high-traffic outdoor exertion.":s==="senior_respiratory"?"Senior / Asthmatic airways are hyper-reactive to PM2.5 and O3; keep rescue medication accessible and avoid traffic corridors.":s==="outdoor_athlete"?"Outdoor Athletes increase minute ventilation up to 55–65 L/min during cardio, multiplying particulate dose 6–8× vs rest.":"General Adult exposure scales directly with exertion intensity and time spent near traffic.";if(o.includes("indoor air scenario")||o.includes("window")||o.includes("ventilat")||o.includes("flush")||o.includes("air out")||o.includes("reduce indoor")){const m=u>60||y,A=y?`Outdoor Ozone (${p} µg/m³) exceeds the 100 µg/m³ safety ceiling.`:u>60?`Outdoor PM2.5 (${u} µg/m³) exceeds the 60 µg/m³ ventilation safety ceiling.`:`Outdoor PM2.5 (${u} µg/m³) is within safe bounds for controlled ventilation.`;return`Indoor Air Decision Brief — ${t.city} (${x}):
• Situation: ${m?"Keep windows sealed and rely on mechanical HEPA filtration.":"Controlled natural ventilation is safe; prioritize active indoor source control."}
• Evidence: Outdoor PM2.5 = ${u} µg/m³${p!=null?`, O3 = ${p} µg/m³`:""}${r?` | ${r}`:""}.
• Interpretation: ${A} Indoor sources (cooking/frying +85 µg/m³, incense +110 µg/m³) accumulate rapidly in sealed rooms unless diluted by HEPA CADR or safe outdoor exchange.
• Recommended Actions:
  1. ${m?"Keep exterior windows/vents closed and set AC to recirculation.":`Open cross-ventilation during ${i.displayWindow} (${i.statusLabel}) to flush indoor CO2 and aerosols.`}
  2. Run a True HEPA purifier (avoid ionizers) on High/Turbo during cooking or incense use.
• Safety Caveat: Modeled indoor values use a single-zone steady-state mass-balance approximation (α = 0.45 sealed); actual levels vary with room leakage and exhaust fans.`}if(o.includes("commute")||o.includes("metro")||o.includes("auto")||o.includes("traffic")||o.includes("bus")||o.includes("drive"))return`Commute Decision Brief — ${t.city} (${x}):
• Situation: Enclosed, filtered transit (Rapid AC Metro) minimizes inhaled particulate dose vs open road modes.
• Evidence: Ambient PM2.5 = ${u} µg/m³ (CPCB NAQI ${t.current.aqi} — ${t.current.aqiCategory})${r?` | ${r}`:""}.
• Interpretation: Open two-wheelers (~1.30× plume factor) and non-AC transit expose commuters directly to tailpipe exhaust and higher breathing rates, whereas AC Metro cuts cabin PM2.5 infiltration while lowering per-km CO2 emissions.
• Recommended Actions:
  1. Prefer Rapid AC Metro or enclosed AC transit with recirculation.
  2. If traveling by two-wheeler or walking >10 min, wear a snug N95 respirator and shift flexible trips toward ${i.displayWindow}.
• Safety Caveat: Estimates apply regional ${t.metadata.provider} background PM2.5 and corridor infiltration factors; kerbside congestion hotspots can be higher (${b}).`;if(o.includes("child")||o.includes("kid")||o.includes("school")||o.includes("baby")||o.includes("family"))return u>100?`Child Air Protection Advisory for ${t.city}:
Children have developing lungs and higher respiratory rates per kilogram of body weight. With current PM2.5 at ${u} µg/m³, ensure schools conduct physical education indoors and keep outdoor playtime to a strict minimum. When outdoors for necessary transit, equip a well-fitted pediatric particulate mask.`:`Family Air Quality Guidance:
Outdoor PM2.5 is ${u} µg/m³. Today's relatively lower exposure window is ${i.displayWindow}. Schedule outdoor family activities during this window and avoid major arterial roadways during morning and evening rush hours.`;if(o.includes("inhaled")||o.includes("exposure simulation")||o.includes("personal exposure")||o.includes("contributed most"))return`Personal Exposure Decision Brief — ${t.city} (${x}):
• Situation: Inhaled particulate dose depends on ambient PM2.5, breathing rate (minute ventilation V_E), duration, and mask seal.
• Evidence: City PM2.5 = ${u} µg/m³ (CPCB NAQI ${t.current.aqi} — ${t.current.aqiCategory}) | Profile: ${c}${r?` | ${r}`:""}.
• Interpretation: Vigorous exertion (55–65 L/min) multiplies particulate intake 3–4× over light walking (16 L/min). ${b}
• Recommended Actions:
  1. Wear a well-fitted N95 (nominal 95% filtration) when ambient PM2.5 exceeds safe levels.
  2. Shift outdoor exercise to ${i.displayWindow} (${i.statusLabel}) or move cardio indoors with HEPA filtration.
• Safety Caveat: M_inh = C_ambient × V_E × t × (1 − η_mask) models gross upper-airway intake, not clinical alveolar deposition.`;if(o.includes("mask")||o.includes("n95")||o.includes("cloth")||o.includes("surgical")||o.includes("respirator"))return`Mask Efficacy & Barrier Science:
• Cloth Masks: Provide only 20–25% nominal filtration for PM2.5 because woven fabric pores (20–100 µm) are much larger than fine combustion aerosols (<2.5 µm).
• Surgical Masks: Filter ~60% under ideal conditions, but lack perimeter facial seal, allowing inward leakage around the cheeks and nose bridge.
• Certified N95 / FFP2: Provides >95% filtration efficiency using electrostatically charged meltblown polypropylene microfibers that capture sub-micron particles via impaction, interception, and diffusion.

Recommendation: When ambient PM2.5 exceeds 90 µg/m³, wear a snug-fitting N95 respirator for all outdoor transit.`;if(o.includes("plant")||o.includes("plants")||o.includes("nasa"))return`Indoor Plants vs. Air Quality Reality:
While the 1989 NASA Clean Air Study demonstrated that potted plants absorb certain VOCs (like benzene and formaldehyde) in sealed airtight test chambers over days, peer-reviewed building science studies show that plants have virtually NEGLIGIBLE (<1%) capacity to remove ambient fine particulate matter (PM2.5) in real-world ventilated rooms.

To clean particulate air indoors, mechanical HEPA filtration (with a Clean Air Delivery Rate of 200–300 m³/h) is required. Plants add psychological calm and aesthetics, but cannot substitute for a particulate filter.`;if(o.includes("inversion")||o.includes("winter")||o.includes("why is pollution")||o.includes("stubble")||o.includes("night"))return`Atmospheric Mechanics & Inversion Trapping in ${t.city}:
During clear winter evenings, the Earth's surface radiates heat rapidly into space, cooling the ground air layer while warmer air remains aloft. This creates a "thermal inversion cap" where the planetary boundary layer collapses from ~1,200 meters in the afternoon down to 100–200 meters overnight.

With low surface wind speeds (<6 km/h), vehicular tailpipe emissions, brick kiln soot, and biomass smoke become physically trapped in a thin ground blanket, causing PM2.5 to double between 8 PM and 9 AM. Midday solar heating breaks this cap, creating today's lower exposure window (${i.displayWindow}).`;if(o.includes("sleep")||o.includes("bedroom")||o.includes("overnight")||o.includes("nighttime"))return`Overnight Bedroom Air Protocol for ${t.city}:
Humans spend approximately 7 to 9 continuous hours in the bedroom, inhaling 2,500 to 3,500 litres of air. Because outdoor nocturnal inversion traps severe pollution at ground level, particles seep through window cracks.

Actionable Directive:
1. Keep bedroom windows and doors closed to minimize the infiltration volume.
2. Run your HEPA air purifier continuously on Quiet / Medium mode placed at least 1 meter away from walls and near breathing height.
3. Avoid burning mosquito coils or dhoop incense, which emit high concentrations of formaldehyde and PM2.5 in closed bedrooms.`;if(o.includes("cpcb")||o.includes("epa")||o.includes("difference between")||o.includes("standard")||o.includes("scale"))return`Understanding CPCB NAQI vs. US EPA AQI:
• Indian CPCB NAQI: Calibrated by the Central Pollution Control Board (2014) for Indian ambient realities. Its PM2.5 scale is: 0–30 (Good), 31–60 (Satisfactory), 61–90 (Moderate), 91–120 (Poor), 121–250 (Very Poor), and 250+ (Severe). Current CPCB NAQI for ${t.city} is ${t.current.aqi} (${t.current.aqiCategory}).
• US EPA AQI: Employs stricter public health brackets: 0–12 µg/m³ (Good), 12.1–35.4 (Moderate), 35.5–55.4 (Unhealthy for Sensitive), 55.5–150.4 (Unhealthy), 150.5–250.4 (Very Unhealthy), and 250.5+ (Hazardous).

BreatheWise displays both in the Transparency Drawer so users and judges can compare verified global standards side-by-side.`;if(o.includes("primary")||o.includes("dominant")||o.includes("driving")||o.includes("which pollutant")||o.includes("main problem")){const m=t.current.primaryPollutant||"PM2.5",A=t.current.pm10!=null?` PM10 is ${t.current.pm10} µg/m³.`:"",W=t.current.no2!=null?` NO2 is ${t.current.no2} µg/m³.`:"",ve=t.current.o3!=null?` Ozone is ${t.current.o3} µg/m³.`:"";return`Primary Pollutant Analysis for ${t.city}:
The governing pollutant driving your CPCB NAQI of ${t.current.aqi} (${t.current.aqiCategory}) is ${m} (PM2.5 concentration: ${u} µg/m³).${A}${W}${ve}

Fine particulate matter (<2.5 µm) originates primarily from vehicular combustion, biomass/stubble smoke, and industrial emissions. Because PM2.5 particles are small enough to penetrate deep into pulmonary alveoli and enter the bloodstream, personal barrier protection (N95) and indoor HEPA air cleaning are your most effective interventions today.`}if(o.includes("when to")||o.includes("best time")||o.includes("what time")||o.includes("shift")||o.includes("outdoor timing"))return`Daily Outdoor Exposure Planning for ${t.city}:
• Optimal Window: Today's lowest relative exposure window is ${i.displayWindow} (Average PM2.5: ~${i.averagePm25} µg/m³, providing a ${i.reductionVsPeakPercent}% drop vs peak hours).
• Convective Mechanism: Daytime solar insolation expands the planetary boundary layer, diluting ground-level exhaust.
• Actionable Guidance: Shift all essential outdoor errands, groceries, or transit to ${i.displayWindow}. Avoid outdoor exposure between 7:00–10:00 AM and 5:30–8:30 PM when surface nocturnal inversion traps tailpipe plumes at breathing level.`;if(o.includes("purifier")||o.includes("hepa")||o.includes("ionizer")||o.includes("cadr")||o.includes("ozone generator"))return`Air Purifier Science & Technology Guide:
• True HEPA (H13 / H14): Mechanical fiberglass filtration that captures at least 99.97% of 0.3 µm particles. Safe, zero emissions, and the gold standard for particulate removal.
• Activated Carbon Stage: Necessary to adsorb toxic gases, VOCs, and cooking odors that pass through HEPA.
• CRITICAL WARNING — Avoid Ionizers & Ozone Generators: Electronic ionizers and electrostatic cleaners produce secondary Ozone (O3) and reactive free radicals as byproducts. Ozone is a severe pulmonary irritant that exacerbates asthma and damages airway epithelial tissue.
• Sizing Rule: Ensure your purifier CADR (Clean Air Delivery Rate) provides at least 4 to 5 Air Changes per Hour (ACH) for your room volume (m³).`;if(o.includes("what should i do")||o.includes("what to avoid")||o.includes("right now")||o.includes("checklist")||o.includes("action"))return`Immediate Air Protection Action Checklist for ${t.city} (PM2.5: ${u} µg/m³):
1. ENVELOPE: ${u>60?"Keep all exterior windows, doors, and balcony vents strictly sealed.":"Brief 15-min natural ventilation safe during "+i.displayWindow+"."}
2. INDOOR: Run your HEPA air purifier on Medium/Turbo mode in the primary living or sleeping area.
3. TRANSIT: Avoid open two-wheeler or auto-rickshaw transit in traffic. Choose AC Metro or enclosed vehicles with internal AC recirculation.
4. BARRIER: Wear a certified N95 respirator if stepping outside during peak traffic.
5. AVOID: Do not burn incense, candles, or mosquito coils; avoid indoor deep-frying without kitchen exhaust running on maximum.`;const O=r?`

Active Scenario Context: ${r}`:"";return`In ${t.city} (${x}), current PM2.5 is ${t.current.pm25} µg/m³ and CPCB NAQI is ${t.current.aqi} (${t.current.aqiCategory}, driven by ${t.current.primaryPollutant}). Today's lowest relative exposure window is ${i.displayWindow} (${i.statusLabel}). For your ${s.replace("_"," ")} profile, prioritize barrier protection (N95) during rush hours and keep indoor spaces sealed when outdoor PM2.5 exceeds 60 µg/m³.${O}`},P=`You are BreatheWise AI, an expert Environmental Intelligence and Living Assistant.
Current verified environmental context for ${t.city}, ${t.state}, India (${t.metadata.latitude.toFixed(4)}°N, ${t.metadata.longitude.toFixed(4)}°E):
- Data Provenance: ${x} (Provider: ${t.metadata.provider})
- CPCB NAQI: ${t.current.aqi} (${t.current.aqiCategory}), Dominant Pollutant: ${t.current.primaryPollutant}
- Pollutants: PM2.5=${t.current.pm25} µg/m³, PM10=${t.current.pm10??"unobserved"} µg/m³, NO2=${t.current.no2??"unobserved"} µg/m³, SO2=${t.current.so2??"unobserved"} µg/m³, CO=${t.current.co??"unobserved"} mg/m³, O3=${t.current.o3??"unobserved"} µg/m³
- Weather: Temp=${t.weather.temperature}°C, Humidity=${t.weather.humidity}%, Wind=${t.weather.windSpeed} km/h
- Lowest Exposure Window: ${i.displayWindow} (${i.statusLabel})
- Active Vulnerability Profile: ${s}
- Ozone Warning: ${i.ozoneRiskWarning||"None"}
${r?`- User Active Scenarios: ${r}`:""}

STRICT RULES:
1. If PM2.5 > 60 µg/m³ or O3 > 100 µg/m³, NEVER tell the user to open windows or ventilate.
2. If PM2.5 > 120 µg/m³, advise against outdoor aerobic workouts.
3. Distinguish measured/modeled values honestly and state data provenance if asked. Never invent numbers or claim cached/baseline data is live.
4. Never diagnose diseases or prescribe medications.
Keep responses direct, actionable, and grounded in the exact numbers above.`,k=st(n);if($)try{const p=await ue(fetch($,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:e,history:k,systemInstruction:P,models:[...he]})}),de,"Hosted Gemini proxy");if(p.ok){const y=await p.json(),c=typeof(y==null?void 0:y.text)=="string"?y.text.trim():"";if(c)return{text:c,source:"Gemini — hosted service"}}}catch(p){console.warn("[BreatheWise] Hosted Gemini proxy unavailable, checking user key / deterministic fallback.",p)}if(N&&N!=="YOUR_GEMINI_API_KEY"&&N!=="YOUR_GEMINI_API_KEY_HERE")try{let p=null;for(const y of he)try{const b=(d?d(N,P,y):new ot(N).getGenerativeModel({model:y,systemInstruction:P})).startChat({history:k}),m=(G=(await ue(b.sendMessage(e),de,`Gemini assistant (${y})`)).response.text())==null?void 0:G.trim();if(m)return{text:m,source:"Gemini — user API key"};p=new Error(`Empty response from ${y}`)}catch(c){p=c}throw p||new Error("All configured Gemini models failed")}catch(p){console.warn("[BreatheWise] Gemini chat error, using deterministic response.",p)}return{text:M(),source:"Engine response — AI unavailable"}}const dt=()=>{const{telemetry:e,cleanAirWindow:n,userPreferences:t,sessionApiKey:i,setSessionApiKey:s,scenarioState:a,pendingAiPrompt:r,clearPendingAiPrompt:d,dayTwinSummary:g}=be(),o=!!e.metadata.isUnavailable,w=e.city.includes("—")?e.city.split("—")[0].trim():e.city,u=!!"https://breathewise-gemini-proxy.tejdeepreddy015.workers.dev".trim(),f=()=>{const c=u?"Gemini — hosted service (with deterministic physics fallback)":i?"Gemini — user API key (Live LLM + Deterministic Physics)":"Engine response — AI unavailable (Add optional Gemini key below for live LLM synthesis)",b=t.vulnerabilityProfile.replace(/_/g," ");return o?`Engine: ${c}
Live atmospheric measurements are unavailable for ${e.city}, ${e.state} (no fabricated readings used). Select a calibrated station in the header or ask a general protection question.`:`Engine: ${c}
• Situation (${w}): CPCB NAQI ${e.current.aqi} (${e.current.aqiCategory}), driven by ${e.current.primaryPollutant} | PM₂.₅ = ${e.current.pm25} µg/m³
• Best Outdoor Window: ${n.displayWindow} (${n.statusLabel})
• Active Profile: ${b}

Use Quick Questions on the right, click "Explain with AI" in any workspace, or ask your own question below.`},[h,v]=I.useState([{id:"welcome",role:"assistant",content:f(),timestamp:"Just now"}]),[E,U]=I.useState(""),[$,N]=I.useState(!1),[x,M]=I.useState(!1),[P,k]=I.useState(i||""),D=I.useRef(null);I.useEffect(()=>{v(c=>c.length===1&&c[0].id==="welcome"?[{...c[0],content:f()}]:c)},[e.city,e.current.pm25,e.current.aqi,e.current.aqiCategory,e.current.primaryPollutant,n.displayWindow,o]),I.useEffect(()=>{var c;h.length>1&&((c=D.current)==null||c.scrollIntoView({behavior:"smooth"}))},[h]),I.useEffect(()=>{if(r&&!$){const c=r;d(),p(c)}},[r]);const G=()=>{const c=a.commute,b=a.indoor,O=a.exposure,m=`Commute: ${c.origin} -> ${c.destination} (${c.distanceKm} km via ${c.mode}); Indoor: ${b.roomType} ${b.roomAreaM2}m² at ${b.ventilationAch} ACH, Purifier ${b.usingPurifier?`ON (${b.purifierCadr} m³/h CADR)`:"OFF"}, Source=${b.indoorSource}; Exposure: ${O.activity} for ${O.durationMinutes} min, Mask=${O.maskType}`;return g?`${g} | ${m}`:m},p=async c=>{const b=c||E;if(!b.trim()||$)return;const O={id:`u-${Date.now()}`,role:"user",content:b.trim(),timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};v(m=>[...m,O]),U(""),N(!0);try{const m=await at(b,h,e,n,t.vulnerabilityProfile,i,G()),A={id:`b-${Date.now()}`,role:"assistant",content:m.text,sourceLabel:m.source,timestamp:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};v(W=>[...W,A])}finally{N(!1)}},y=[{label:"Is it safe to exercise today?",icon:l.jsx(Ae,{className:"w-4 h-4 text-[#0284C7]"}),bg:"bg-[#E0F2FE]"},{label:"How can I reduce indoor pollution?",icon:l.jsx(Ie,{className:"w-4 h-4 text-[#16A34A]"}),bg:"bg-[#DCFCE7]"},{label:"Which mask is best?",icon:l.jsx($e,{className:"w-4 h-4 text-[#2563EB]"}),bg:"bg-[#DBEAFE]"},{label:"Why is AQI high when PM2.5 is low?",icon:l.jsx(Ne,{className:"w-4 h-4 text-[#0D9488]"}),bg:"bg-[#CCFBF1]"},{label:"Is this based on live data?",icon:l.jsx(Oe,{className:"w-4 h-4 text-[#D97706]"}),bg:"bg-[#FEF3C7]"}];return l.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch animate-in fade-in duration-200",children:[l.jsxs("div",{className:"lg:col-span-8 rounded-2xl bg-white/88 backdrop-blur-md border border-white/95 shadow-[0_10px_28px_-8px_rgba(15,44,76,0.1)] flex flex-col min-h-[430px] max-h-[540px] overflow-hidden",children:[x&&l.jsxs("div",{className:"p-3.5 bg-[#F0F7FD] border-b border-[#CBE0F2] text-xs space-y-2 animate-in fade-in",children:[l.jsxs("div",{className:"flex justify-between items-center",children:[l.jsxs("span",{className:"font-bold text-[#0C2340] flex items-center space-x-1.5",children:[l.jsx(ye,{className:"w-4 h-4 text-[#0EA5E9]"}),l.jsxs("span",{children:["Session-Only Gemini API Key ",i?"(Active)":"(Optional)"]})]}),l.jsx("button",{type:"button",onClick:()=>M(!1),className:"text-[#5A7896] hover:text-[#0C2340] font-bold p-1 cursor-pointer",children:"✕"})]}),l.jsx("p",{className:"text-[#476788] text-[11px]",children:"Stored only in volatile session memory and cleared when you close the tab."}),l.jsxs("div",{className:"flex space-x-2",children:[l.jsx("input",{type:"password",placeholder:"AIzaSy...",value:P,onChange:c=>k(c.target.value),className:"flex-1 px-3 py-1.5 text-xs bg-white border border-[#CBE0F2] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/30 font-mono"}),l.jsx("button",{type:"button",onClick:()=>{s(P.trim()),M(!1)},className:"px-4 py-1.5 bg-[#0EA5E9] hover:bg-[#0284C7] text-white rounded-xl font-bold text-xs cursor-pointer",children:"Save"}),i&&l.jsx("button",{type:"button",onClick:()=>{s(""),k(""),M(!1)},className:"px-3 py-1.5 bg-white border border-rose-200 text-rose-700 rounded-xl font-medium text-xs hover:bg-rose-50 cursor-pointer",title:"Remove Key",children:l.jsx(Ce,{className:"w-3.5 h-3.5"})})]})]}),l.jsxs("div",{className:"flex-1 p-5 overflow-y-auto space-y-4 text-[13px]",children:[h.map(c=>l.jsxs("div",{className:`flex items-start space-x-3 ${c.role==="user"?"justify-end":"justify-start"}`,children:[c.role==="assistant"&&l.jsx("div",{className:"w-9 h-9 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm",children:l.jsx("svg",{className:"w-4.5 h-4.5",viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"2",children:l.jsx("path",{d:"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"})})}),l.jsxs("div",{className:`p-4 rounded-2xl max-w-[85%] sm:max-w-[80%] leading-relaxed ${c.role==="user"?"bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] text-white shadow-sm font-medium":"bg-white/95 text-[#0C2340] border border-[#E6F1FA] shadow-2xs"}`,children:[c.role==="assistant"&&l.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-2 mb-1.5",children:[l.jsxs("div",{className:"font-extrabold text-[#0C2340]",children:["BreatheWise ",l.jsx("span",{className:"text-[#10B981]",children:"AI"})]}),c.sourceLabel&&l.jsx("span",{className:`text-[10px] font-bold px-2 py-0.5 rounded-full border ${c.sourceLabel.startsWith("Gemini")?"bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]":"bg-[#F0F7FD] text-[#476788] border-[#DCEBF7]"}`,children:c.sourceLabel})]}),l.jsx("div",{className:"whitespace-pre-wrap",children:c.content})]}),c.role==="user"&&l.jsx("div",{className:"w-8 h-8 rounded-full bg-gradient-to-b from-[#38BDF8] to-[#0284C7] text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs",children:l.jsx(Ee,{className:"w-4 h-4"})})]},c.id)),$&&l.jsxs("div",{className:"flex items-center space-x-2 text-[#476788] text-xs italic p-2",children:[l.jsx("span",{className:"w-2 h-2 rounded-full bg-[#0EA5E9] animate-ping mr-1"}),"Evaluating live telemetry and guidelines..."]}),l.jsx("div",{ref:D})]}),l.jsxs("div",{className:"p-3.5 border-t border-[#E6F1FA] bg-white/85 space-y-2",children:[l.jsxs("div",{className:"flex items-center justify-between px-1 text-[10.5px] font-semibold text-[#5A7896]",children:[l.jsxs("span",{children:["Engine:"," ",l.jsx("strong",{className:u||i?"text-[#059669]":"text-[#0284C7]",children:u?"Gemini — hosted service (Active)":i?"Gemini — user API key (Active)":"Deterministic Physics Engine (Add Key for Live Gemini)"})]}),l.jsxs("span",{className:"hidden sm:inline text-[#7B97B2]",children:["Profile: ",t.vulnerabilityProfile.replace("_"," ")]})]}),l.jsxs("form",{onSubmit:c=>{c.preventDefault(),p()},className:"flex items-center space-x-2",children:[l.jsx("button",{type:"button",onClick:()=>M(c=>!c),"aria-label":"Gemini API Key Settings",title:i?"Gemini Key Active (Click to manage)":"Optional Session Gemini Key",className:`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${i||x?"bg-[#E0F2FE] border-[#0EA5E9] text-[#0284C7]":"bg-white border-[#DCEBF7] text-[#476788] hover:text-[#0C2340]"}`,children:l.jsx(xe,{className:"w-4 h-4"})}),l.jsx("input",{type:"text",value:E,onChange:c=>U(c.target.value),placeholder:"Ask about air quality, health tips, or exposure...",className:"flex-1 bg-white border border-[#DCEBF7] rounded-xl px-4 py-2.5 text-xs text-[#0C2340] placeholder:text-[#7B97B2] focus:outline-none focus:ring-2 focus:ring-[#0EA5E9]/25 focus:border-[#0EA5E9] transition-all"}),l.jsx("button",{type:"submit",disabled:!E.trim()||$,"aria-label":"Send question",className:"p-2.5 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] hover:brightness-105 disabled:opacity-45 text-white transition-all cursor-pointer shadow-sm shrink-0",children:l.jsx(we,{className:"w-4 h-4"})})]})]})]}),l.jsxs("div",{className:"lg:col-span-4 rounded-2xl bg-white/88 backdrop-blur-md border border-white/95 p-5 shadow-[0_10px_28px_-8px_rgba(15,44,76,0.1)] flex flex-col space-y-3",children:[l.jsx("h2",{className:"text-[15px] font-extrabold text-[#0C2340]",children:"Quick Questions"}),l.jsx("div",{className:"space-y-2.5 flex-1 flex flex-col justify-center",children:y.map(c=>l.jsxs("button",{type:"button",onClick:()=>p(c.label),disabled:$,className:"w-full px-3.5 py-3 rounded-xl bg-white/95 hover:bg-white border border-[#E6F1FA] hover:border-[#0EA5E9]/60 flex items-center space-x-3 transition-all cursor-pointer text-left shadow-2xs",children:[l.jsx("div",{className:`w-8 h-8 rounded-lg ${c.bg} flex items-center justify-center shrink-0`,children:c.icon}),l.jsx("span",{className:"text-xs font-bold text-[#0C2340] leading-snug",children:c.label})]},c.label))})]})]})};export{dt as AiAssistantWorkspace};
