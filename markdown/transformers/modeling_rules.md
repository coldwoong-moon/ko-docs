<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/modeling_rules | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 구조 규칙

Transformers는 모든 `modeling_*.py`, `modular_*.py`, `configuration_*.py` 파일에 정적 규칙 집합을 적용합니다. [mlinter](https://github.com/huggingface/transformers-mlinter) 패키지가 검사 엔진을 제공하고, 저장소는 활성 규칙 집합을 `utils/rules.toml`에 보관합니다. 이 로컬 TOML 덕분에 새 `transformers-mlinter` 릴리스를 기다리지 않고 규칙을 빠르게 활성화하거나 비활성화하거나 조정할 수 있습니다.

!!! tip

    전체 검사기 참조와 사용법에 관한 자세한 내용은 [mlinter 문서](https://huggingface.github.io/transformers-mlinter/)를 참고하세요.


이것은 모델링 코드를 추가하거나 변경할 때 지켜야 할 모델 규칙입니다. 코드베이스의 일관성을 유지하고 파이프라인 병렬 처리, 디바이스 맵, 가중치 묶기 같은 기능과의 호환성을 보장합니다.

## 검사기 실행하기

`make typing`은 저장소 래퍼를 통해 `ty` 타입 검사기와 함께 `mlinter`를 실행하므로 `utils/rules.toml`을 반영합니다. 다음 명령으로 같은 래퍼를 직접 실행하세요.

```bash
python utils/check_modeling_structure.py                 # check all modeling files
python utils/check_modeling_structure.py --changed-only  # check only files changed vs origin/main
python utils/check_modeling_structure.py --list-rules    # list all rules and their enabled status
python utils/check_modeling_structure.py --rule TRF001   # show built-in docs for a specific rule
```

개발 중에는 `--changed-only` 플래그가 가장 빠른 선택지입니다. 메인 브랜치를 기준으로 수정한 파일만 검사합니다. 래퍼 대신 `mlinter`를 직접 호출한다면 로컬 재정의가 적용되도록 `--rules-toml utils/rules.toml`을 전달하세요.

## 위반 수정하기

규칙 위반이 감지되면 오류는 다음과 같은 모습입니다.

```
src/transformers/models/acme/modeling_acme.py:18: TRF013: AcmeModel.__init__ does not call self.post_init().
```

규칙 ID를 사용해 [규칙 참조](#rules-reference)에서 수정 방법을 찾으세요. TRF013은 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel) 서브클래스가 `self.post_init()`을 호출하지 않을 때 발생합니다. 이 메서드는 필수적인 마무리 단계를 수행하며, 생략하면 런타임 버그가 생깁니다.

```diff
 class AcmeModel(AcmePreTrainedModel):
     def __init__(self, config):
         super().__init__(config)
         self.layers = nn.ModuleList(
             [AcmeDecoderLayer(config) for _ in range(config.num_hidden_layers)]
         )
+        self.post_init()
```

## 규칙 참조

아래의 각 규칙에는 적용하는 내용과 수정 방법을 보여 주는 diff가 있습니다. 저장소의 현재 규칙 집합으로 어떤 규칙이든 기본 제공 문서를 보려면 `python utils/check_modeling_structure.py --rule TRF001`을 실행하세요.


### TRF002

base_model_prefix가 비어 있지 않고 공백이 없는 문자열 리터럴인지 검사합니다. 유효하지 않은 접두사는 가중치를 불러올 때의 키 매핑과 기본 모델 접근을 손상할 수 있습니다.

```diff
class AcmePreTrainedModel(PreTrainedModel):
-    base_model_prefix = ""
+    base_model_prefix = "model"
```

### TRF003

forward에서 이전 방식인 `if not return_dict: return (x,)` 패턴을 표시합니다. return_dict를 직접 분기하면 장황하고 실수하기 쉽습니다. @capture_output이나 @can_return_tuple이 처리하게 하세요.

```diff
-def forward(self, x, return_dict=None):
-    if not return_dict:
-        return (x,)
-    return AcmeModelOutput(last_hidden_state=x)
+@can_return_tuple
+def forward(self, x):
+    return AcmeModelOutput(last_hidden_state=x)
```

### TRF004

모델 클래스가 tie_weights 메서드를 정의하지 않는지 검사합니다. tie_weights를 재정의하면 불러오기, device_map 계산, 저장이 손상됩니다. 묶인 가중치는 _tied_weights_keys 클래스 어트리뷰트에 선언하세요.

```diff
-def tie_weights(self):
-    self.lm_head.weight = self.emb.weight
+class AcmeForCausalLM(AcmePreTrainedModel):
+    _tied_weights_keys = ["lm_head.weight"]
```

### TRF005

_no_split_modules가 있으면 그 형태를 검사합니다. 잘못된 값은 디바이스 맵 분할과 샤딩을 손상할 수 있습니다.

```diff
-_no_split_modules = [SomeLayerClass, ""]
+_no_split_modules = ["AcmeDecoderLayer", "AcmeAttention"]
```

### TRF006

forward 시그니처의 캐시 인수가 본문에서 사용되는지 검사합니다. 사용되지 않는 캐시 인수는 캐싱 지원이 불완전하고 API 동작이 일관되지 않다는 신호입니다.

```diff
def forward(self, x, cache=None, use_cache=False):
+    if use_cache:
+        ...
     return x
```

### TRF007

\_\_init\_\_에서 self.post_init() 뒤에 self 어트리뷰트를 할당하는지 검사합니다. post_init 뒤에 모델 구조를 변경하면 초기화와 마무리 작업을 우회하게 됩니다.

```diff
def __init__(self, config):
     ...
-    self.post_init()
-    self.proj = nn.Linear(...)
+    self.proj = nn.Linear(...)
+    self.post_init()
```

### TRF008

모델 클래스의 add_start_docstrings가 비어 있지 않은 인수를 받는지 검사합니다. 인수가 비어 있으면 생성된 API 문서가 불명확하고 품질이 낮아집니다.

```diff
-@add_start_docstrings("")
+@add_start_docstrings("The Acme model.")
 class AcmeModel(AcmePreTrainedModel):
     ...
```

### TRF009

모델의 배포되는 구현 파일(modeling_\*, configuration_\*, processing_\*, image_processing_\*, video_processing_\*, feature_extraction_\*, tokenization_\*, generation_\*.py)에서 다른 모델의 패키지를 임포트하는 것을 표시합니다. 패키지 경로(`from transformers.models.other.modeling_other import X`), 상대 경로(`from ..other.configuration_other import X`), 공개 API(`from transformers import OtherModel`)의 세 가지 형태를 셉니다. 마지막 형태는 클래스 이름에서 소유 디렉터리를 추론하고 그 디렉터리가 정의하는 클래스와 대조해 확인하므로, 결정할 수 없는 이름은 그대로 둡니다. 범위 밖인 것은 `modular_*.py`(다른 모델을 기반으로 하는 것이 목적이며 변환기가 그런 임포트를 평탄화해 없앰), `convert_*.py`, `__init__.py`, `auto` 아래의 파일입니다. 허용되는 대상은 모델 자신의 디렉터리, `auto`, `timm_wrapper`입니다. 모델 하나에 정의 하나입니다. 모델 A의 동작은 자신의 파일에 있어야 하며, 모델 B를 변경했을 때 모델 A가 아무 알림 없이 바뀌어서는 안 됩니다. 이는 모델링뿐만 아니라 모든 종류의 파일에 적용됩니다. 하위 설정은 AutoConfig와 CONFIG_MAPPING을 통해 접근하고, 다른 모델의 코드를 기반으로 하려면 모듈식 파일을 사용하세요.

```diff
-from transformers.models.llama.modeling_llama import LlamaAttention
-from transformers import CLIPTextModelWithProjection
+# Keep implementation local to this model's own files.
+# To build on another model, write modular_acme.py; to reuse a snippet,
+# copy it with a # Copied from comment.
```

### TRF010

configuration_\*.py와 modular_\*.py에서 PreTrainedConfig/PretrainedConfig의 직접 서브클래스에 @strict(accept_kwargs=True)가 있는지 검사합니다. 이것이 없으면 새 설정은 저장소의 런타임 타입 검증 계약에서 빠지고 데이터클래스 기반 설정 표준에서 벗어납니다.

```diff
+@strict(accept_kwargs=True)
 class AcmeConfig(PreTrainedConfig):
     ...
```

### TRF011

PreTrainedModel 서브클래스의 forward()에서 torch.nn.Identity에는 없을 서브모듈 어트리뷰트 접근을 표시합니다. self.layers를 순회하는 루프 변수에 대한 접근과, &lt;attr&gt;이 표준 nn.Module 어트리뷰트가 아닌 self.&lt;submodule&gt;.&lt;attr&gt;이 대상입니다. 파이프라인 병렬 처리는 어떤 서브모듈이든 torch.nn.Identity로 대체할 수 있으므로, 사용자 지정 어트리뷰트(예: decoder_layer.attention_type)를 읽으면 런타임에 AttributeError가 발생합니다. 레이어별 메타데이터는 self.config에서 읽으세요.

```diff
def forward(self, ...):
-    for decoder_layer in self.layers:
+    for i, decoder_layer in enumerate(self.layers):
         hidden_states = decoder_layer(
             hidden_states,
-            attention_mask=causal_mask_mapping[decoder_layer.attention_type],
+            attention_mask=causal_mask_mapping[self.config.layer_types[i]],
         )
```

### TRF012

\_init_weights 안에서 모듈 가중치에 대한 제자리 연산(.normal_(), .zero_(), ...)을 표시합니다. 매개변수에는 아직 다시 초기화해야 하는지를 추적하는 내부 플래그가 있으며, 제자리 연산은 이를 우회합니다. `init` 기본 함수를 사용하세요.

```diff
+from transformers import initialization as init
+
 def _init_weights(self, module):
-    module.weight.normal_(mean=0.0, std=0.02)
+    init.normal_(module.weight, mean=0.0, std=0.02)
```

### TRF013

\_\_init\_\_을 정의하는 모든 PreTrainedModel 서브클래스가 self.post_init()을 호출하는지 검사합니다. 모듈식 파일에서는 super().\_\_init\_\_()도 부모의 post_init을 전파하므로 인정됩니다. post_init은 필수적인 마무리 작업(가중치 초기화, 그레이디언트 체크포인팅 설정 등)을 수행하며, 건너뛰면 미묘한 런타임 버그가 생깁니다.

```diff
class AcmeModel(AcmePreTrainedModel):
     def __init__(self, config):
         super().__init__(config)
         self.layers = nn.ModuleList(...)
+        self.post_init()
```

### TRF014

네이티브 모델 통합 파일에서 `trust_remote_code`를 사용하거나 전달하는 것(예: kwarg로)을 표시합니다. `trust_remote_code`는 바이너리를 포함한 임의의 코드를 불러옵니다. 이는 사용자를 위한 고급 기능이며, 원격 코드는 transformers에서 리뷰하거나 유지 관리할 수 없으므로 네이티브 통합이 의존해서는 안 됩니다.

```diff
class AcmeModel(AcmePreTrainedModel):
     def __init__(self, config):
         super().__init__(config)
-        self.model = AutoModel.from_pretrained(..., trust_remote_code=True)
+        self.model = AutoModel.from_pretrained(...)
```

### TRF015

PreTrainedModel 서브클래스가 비어 있지 않은 _tied_weights_keys를 설정하면, 짝이 되는 설정 파일에 tie_word_embeddings 필드가 있는지 검사합니다. 이 필드가 없으면 사용자가 가중치 묶기를 제어할 수 없습니다. 모델이 무조건 가중치를 묶으므로 직렬화 왕복과 묶이지 않은 헤드를 사용한 파인튜닝이 손상됩니다.

```diff
# configuration_foo.py
 @strict(accept_kwargs=True)
 class FooConfig(PreTrainedConfig):
     hidden_size: int = 768
+    tie_word_embeddings: bool = True
```

### TRF016

image_processing_\*.py 또는 video_processing_\*.py 클래스가 불리언 do_\* 어트리뷰트(do_resize, do_rescale, do_normalize, do_convert_rgb, ...)를 선언하고 preprocess() 또는 _preprocess()를 재정의하면, 각 플래그가 거기서 여전히 소비되는지 검사합니다. 직접 참조하거나, super().preprocess/_preprocess(..., \*\*kwargs)로 위임하거나, 이미지 프로세서에 한해 _preprocess_image_like_inputs/_prepare_image_like_inputs를 통해 전달하면 됩니다. do_sample_frames는 _preprocess()가 실행되기 전에 기본 preprocess()가 소비하므로 예외입니다. 재정의한 메서드가 참조하지 않는 do_X는 쓸모가 없습니다. do_X=False로 설정해도 효과가 없고 연산은 그대로 실행되며, 호출별 재정의가 아무 알림 없이 손상됩니다.

```diff
class AcmeVideoProcessor(BaseVideoProcessor):
     do_resize = True
     do_normalize = True

     def _preprocess(
         self,
         videos,
+        do_resize: bool,
+        do_normalize: bool,
         size,
         image_mean,
         image_std,
         **kwargs,
     ):
         for video in videos:
-            video = self.resize(video, size=size)
-            video = self.normalize(video, image_mean, image_std)
+            if do_resize:
+                video = self.resize(video, size=size)
+            if do_normalize:
+                video = self.normalize(video, image_mean, image_std)
```

### TRF017

@auto_docstring과 @dataclass가 모두 붙은 클래스에서 @auto_docstring이 먼저 오는지 검사합니다. 데코레이터는 아래에서 위로 적용되므로, @dataclass가 위에 있으면 아직 합성된 \_\_init\_\_이 없는 클래스에 @auto_docstring이 먼저 실행됩니다. 그러면 서브클래스가 아니라 부모의 \_\_init\_\_.\_\_doc\_\_을 수정합니다.

```diff
-@dataclass
 @auto_docstring(
     custom_intro="""
     Output type of [`AcmeForPreTraining`].
     """
 )
+@dataclass
 class AcmeForPreTrainingOutput(ModelOutput):
     ...
```

### TRF018

`_init_weights(self, module, ...)`를 재정의하는 모든 PreTrainedModel 서브클래스가 `super()._init_weights(...)`로 상위 호출을 이어 가는지 검사합니다. 모듈식 파일에서는 센티널 `PreTrainedModel._init_weights(self, module)`, `PreTrainedModel._init_weights(module)`, `raise AttributeError(...)`도 허용됩니다. 의도적으로 완전히 재정의한다면 메서드 위에 `# trf-ignore: TRF018`을 넣어 억제하세요. 기본 `_init_weights`는 표준 모듈 유형(Linear, Embedding, LayerNorm, RotaryEmbedding, ...)을 다룹니다. 이를 건너뛰면 재정의한 메서드가 놓친 모든 서브모듈이 초기화되지 않은 채로 남습니다. 이런 문제는 테스트를 통과하고 훨씬 나중에 미묘한 가중치 초기화 버그로 드러납니다(참고: https://github.com/huggingface/transformers/pull/45597).

```diff
from ... import initialization as init

 def _init_weights(self, module):
+    super()._init_weights(module)
     if isinstance(module, AcmeCustomLayer):
-        module.gate.data.zero_()
+        init.zeros_(module.gate)
```

### TRF019

`processing_*.py`에 있는 `*ProcessorKwargs` TypedDict의 비어 있지 않은 `_defaults`를 표시합니다. 기준일 이전에 릴리스된 모델은 예외로 인정됩니다. 하드코딩된 `_defaults`는 프로세서 설정을 Python 소스 곳곳에 흩어 놓고, 설정에서 재정의하기 어렵고, 코드를 비대하게 만듭니다. 허브의 `processor_config.json`에 있으면 체크포인트와 함께 이동하며 코드를 변경하지 않고도 업데이트할 수 있습니다.

```diff
class Gemma4ProcessorKwargs(ProcessingKwargs, total=False):
-    _defaults = {
-        "text_kwargs": {"padding": False},
-        "images_kwargs": {"return_tensors": "pt"},
-    }
     images_kwargs: Gemma4ImageProcessorKwargs
```

### TRF020

설정이 `kv_lora_rank`(Multi-head Latent Attention)를 선언하는 모델 디렉터리에서, KV LoRA 확장 투영(`kv_b_proj` 또는 모든 `nn.Linear(config.kv_lora_rank, ...)`)을 소유한 어텐션 클래스를 검사합니다. 확장은 인라인이 아니라 `forward()`가 호출하는 전용 메서드(예: `expand_kv`)에 있어야 합니다. 모듈식 파일에서는 임포트한 기본 클래스에서 상속한 메서드도 인정됩니다. 외부 백엔드(vLLM/SGLang)는 압축된 KV 캐시를 직접 소비하기 위해 확장을 재정의합니다. `forward()`에 인라인되어 있으면 재정의할 것이 없어 백엔드가 전체 캐시를 구체화해야 하므로, MLA의 존재 이유인 메모리 절약 효과를 잃게 됩니다.

```diff
+    def expand_kv(self, k_nope, k_pe):
+        key_shape = (*k_nope.shape[:-1], -1, self.qk_nope_head_dim + self.v_head_dim)
+        k_nope = self.kv_b_proj(k_nope).view(key_shape).transpose(1, 2)
+        k_nope, value_states = torch.split(k_nope, [self.qk_nope_head_dim, self.v_head_dim], dim=-1)
+        k_pe = k_pe.expand(*k_nope.shape[:-1], -1)
+        key_states = torch.cat((k_nope, k_pe), dim=-1)
+        return key_states, value_states
+
     def forward(self, hidden_states, ...):
         ...
-        k_nope = self.kv_b_proj(k_pass).view(key_shape).transpose(1, 2)
-        k_nope, value_states = torch.split(k_nope, [self.qk_nope_head_dim, self.v_head_dim], dim=-1)
-        k_pe = k_rot.expand(*k_nope.shape[:-1], -1)
-        key_states = torch.cat((k_nope, k_pe), dim=-1)
+        key_states, value_states = self.expand_kv(k_pass, k_rot)
```

### TRF021

modeling_\*.py와 modular_\*.py에서, `<value>`가 Python 스칼라로 결정됨을 증명할 수 있는 `torch.tensor(<value>, ..., device=<non-cpu>)`를 표시합니다. 숫자 리터럴과 이에 대한 산술 연산, torch.finfo/iinfo 필드, 스칼라를 반환하는 내장 함수와 math.\* 호출, 정확히 한 번 바인딩된 지역 변수, 클래스 본문에서 할당된 self.&lt;attr&gt;, 짝이 되는 설정 파일에서 int/float/bool로 어노테이션된 설정 필드(attribute_map을 따름)가 여기에 해당합니다. 시퀀스일 수도 있거나(`eos_token_id: int | list[int] | None`) 결정할 수 없는 것은 그대로 둡니다. \_\_init\_\_, _init_weights, \_\_post_init\_\_, post_init은 캡처 영역 안에서 실행되지 않으므로 예외입니다. torch.tensor(&lt;python scalar&gt;, device=&lt;accelerator&gt;)는 호스트에서 값을 구체화한 다음 디바이스로 복사합니다. CUDA 그래프 캡처는 이 복사를 금지하므로 모델을 캡처할 수 없습니다. torch.full((), &lt;value&gt;, dtype=..., device=...)은 캡처할 수 있는 커널로 동기화 없이 디바이스에서 같은 0차원 텐서를 채웁니다.

```diff
def get_placeholder_mask(self, input_ids, inputs_embeds):
     special_image_mask = (
         inputs_embeds
         == self.get_input_embeddings()(
-            torch.tensor(self.config.image_token_id, dtype=torch.long, device=inputs_embeds.device)
+            torch.full((), self.config.image_token_id, dtype=torch.long, device=inputs_embeds.device)
         )
     ).all(-1)
```

### TRF022

modeling_\*.py 또는 modular_\*.py의 `_no_split_modules` 리스트에 있는 모든 문자열이 그 파일에 정의되었거나, 파일로 임포트되었거나, 같은 모델 디렉터리의 형제 모듈이 정의한 클래스의 이름인지 검사합니다. 값의 형태만 검사하는 TRF005를 보완합니다. `device_map`은 런타임에 이 문자열을 `module.__class__.__name__`과 매칭하므로, 오래되었거나 철자가 틀린 이름은 아무것과도 일치하지 않고 아무 알림 없이 무시됩니다. 그 결과 함께 유지해야 할 모듈이 여전히 여러 디바이스로 나뉠 수 있습니다. 다른 모델의 클래스를 가리키는 항목은 고치지 말고 삭제하세요. `post_init`이 이미 자식 하위 모델에서 `_no_split_modules`를 수집합니다.

```diff
class VideoLlavaPreTrainedModel(PreTrainedModel):
-    _no_split_modules = ["VideoLlavaVisionAttention"]
```

### TRF023

configuration_\*.py와 modular_\*.py에서, 표준 이름 대신 업스트림 논문의 약어로 이름을 지은 `*Config` 필드를 표시합니다. d_model/n_embd -> hidden_size, d_ff/d_inner/ffn_dim/ffn_hidden_size/expansion_ratio -> intermediate_size, d_head -> head_dim, n_head/n_heads -> num_attention_heads, n_layer/n_layers/num_blocks -> num_hidden_layers입니다. 필드는 클래스 본문과 \_\_init\_\_/\_\_post_init\_\_의 할당 및 기본값에서 읽습니다. 모호하지만 관용적인 이름(num_heads, num_layers, embed_dim, mlp_ratio)은 표시하지 않으며, cutoff_date 이전에 추가된 모델은 기존 이름을 유지합니다. device_map 계획, 텐서/파이프라인 병렬 계획, 양자화, PEFT, 어텐션 백엔드 선택, `attribute_map` 소비자 등 모델의 형상을 읽는 모든 것은 표준 이름을 찾으므로, 같은 값을 `d_model`로 표기한 설정은 아무 알림 없이 이 모두에서 제외됩니다. 체크포인트 자체의 표기는 변환 스크립트에서 매핑하세요.

```diff
@strict(accept_kwargs=True)
 class AcmeConfig(PreTrainedConfig):
-    d_model: int = 1024
-    d_ff: int = 4096
-    n_heads: int = 16
-    n_layers: int = 24
+    hidden_size: int = 1024
+    intermediate_size: int = 4096
+    num_attention_heads: int = 16
+    num_hidden_layers: int = 24
```

### TRF024

modeling_\*.py와 modular_\*.py에서, torch.nn 생성자(Linear, Embedding, LayerNorm, RMSNorm, GroupNorm, BatchNorm\*, InstanceNorm\*, Conv\*d, ConvTranspose\*d, Bilinear, MultiheadAttention)의 차원 인수에 있는 8보다 큰 정수 리터럴을 표시합니다. 위치 인수와 키워드 인수(in_features, out_features, in_channels, out_channels, num_embeddings, embedding_dim, embed_dim, normalized_shape, num_channels, hidden_size)가 모두 대상입니다. 연산자 형상 인수(kernel_size, stride, padding, num_groups)는 무시하며, 8 이하의 리터럴은 스칼라 헤드, 이진 분류기, RGB 채널 수가 걸리지 않도록 허용합니다. cutoff_date 이전에 추가된 모델은 예외입니다. 하드코딩된 너비는 모듈을 하나의 체크포인트 크기에 고정합니다. 규모가 다른 같은 아키텍처를 불러오면 형상 불일치가 생기며, 이를 가리키는 설정 필드가 없으므로 `from_pretrained`는 어떤 값이 잘못되었는지 알려 줄 수 없습니다. 또한 신뢰할 수 있는 단일 출처가 둘로 나뉘므로, 설정을 편집해도 만들어지는 모델이 더 이상 바뀌지 않습니다.

```diff
class AcmeAtomEmbedding(nn.Module):
     def __init__(self, config):
         super().__init__()
-        self.proj = nn.Linear(768, 3072, bias=False)
-        self.norm = nn.LayerNorm(3072)
+        self.proj = nn.Linear(config.hidden_size, config.intermediate_size, bias=False)
+        self.norm = nn.LayerNorm(config.intermediate_size)
```

### TRF025

modeling_\*.py와 modular_\*.py에서, PreTrainedModel을 상속하지 않는 클래스(레이어, 어텐션 모듈, 인코더 같은 일반 nn.Module 블록) 안에서 마스크 팩터리(masking_utils의 진입점인 create_causal_mask, create_bidirectional_mask, create_sliding_window_causal_mask, create_chunked_causal_mask, create_masks_for_generate와 모든 create_\*_mask 헬퍼)를 호출하는 것을 표시합니다. 마스크 생성은 레이어마다 달라지지 않는 O(시퀀스 길이의 제곱) 작업이므로, 레이어에서 만들면 레이어마다 그 비용을 한 번씩 치르게 됩니다. 그리고 각 레이어가 자체 마스크를 소유하므로 어텐션 백엔드에 준비된 마스크 하나를 더 이상 넘길 수 없습니다. 모델에서 한 번 만들어 아래로 전달하세요.

```diff
class AcmeLayer(nn.Module):
     def forward(self, hidden_states, attention_mask=None, **kwargs):
-        attention_mask = create_causal_mask(
-            config=self.config, input_embeds=hidden_states, attention_mask=attention_mask, ...
-        )
         return self.self_attn(hidden_states, attention_mask, **kwargs)

 class AcmeModel(AcmePreTrainedModel):
     def forward(self, input_ids=None, attention_mask=None, **kwargs):
+        causal_mask = create_causal_mask(
+            config=self.config, input_embeds=inputs_embeds, attention_mask=attention_mask, ...
+        )
         for layer in self.layers:
-            hidden_states = layer(hidden_states, attention_mask, **kwargs)
+            hidden_states = layer(hidden_states, causal_mask, **kwargs)
```

### TRF026

modeling_\*.py와 modular_\*.py에서, \_\_init\_\_과 forward만 정의하고, \_\_init\_\_에서 self.&lt;attr&gt;을 정확히 하나만 할당하며, forward 본문이 정확히 그 어트리뷰트에 대한 `return self.<attr>(...)`인(앞에 있는 독스트링은 무시) PreTrainedModel이 아닌 클래스를 표시합니다. 다른 메서드, 추가 어트리뷰트, return 앞의 문, forward의 `super()` 호출이 하나라도 있으면 클래스가 자체 작업을 수행한다는 뜻입니다. 이런 래퍼는 아무것도 계산하지 않으면서 모든 가중치 이름, _no_split_modules, 병렬 처리 계획, 모든 변환 매핑에 단계를 하나 더합니다. 그리고 읽는 사람은 그 사실을 알아내기 위해 클래스를 하나 더 열어야 합니다. PreTrainedModel 서브클래스는 예외입니다. forward가 위임만 하더라도 from_pretrained와 자동 클래스를 위해 존재하기 때문입니다.

```diff
-class AcmeAtomTransformer(nn.Module):
-    def __init__(self, config):
-        super().__init__()
-        self.encoder = AcmeEncoder(config)
-
-    def forward(self, hidden_states, **kwargs):
-        return self.encoder(hidden_states, **kwargs)
-
 class AcmeModel(AcmePreTrainedModel):
     def __init__(self, config):
         super().__init__(config)
-        self.atom_transformer = AcmeAtomTransformer(config)
+        self.encoder = AcmeEncoder(config)
```

### TRF027

modeling_\*.py, modular_\*.py, configuration_\*.py의 모든 `assert` 문을 표시합니다. `python -O`는 assert를 제거하므로, assert로 작성한 형상 또는 설정 검사는 최적화된 실행에서 아무 알림 없이 사라집니다. 또한 assert는 단순한 AssertionError만 내지만, ValueError는 문제가 되는 값을 밝히고 어떻게 해야 하는지 알려 줄 수 있습니다.

```diff
def forward(self, hidden_states):
-    assert hidden_states.dim() == 3
+    if hidden_states.dim() != 3:
+        raise ValueError(f"Expected a 3D tensor, got shape {tuple(hidden_states.shape)}.")
```

### TRF028

modeling_\*.py, modular_\*.py, configuration_\*.py, processing_\*.py, image_processing_\*.py, video_processing_\*.py의 첫 25줄에 `Licensed under the <name> License` 줄이 있고, 그 뒤에 `You may obtain a copy of the License at`부터 `limitations under the License.`까지 표준 보증 문단의 모든 구절이 있는지 검사합니다. 먼저 줄을 이어 붙이고 소문자로 바꾸므로 줄바꿈과 주석 스타일은 상관없습니다. 라이선스 이름과 저작권 줄은 모델마다 다르므로 검사하지 않습니다. 헤더 없이 배포된 파일은 출처가 모호하며, 나중에 추가하려면 이미 릴리스된 파일을 건드려야 합니다. `Apache License`만 매칭하면 중간에 잘린 문단, URL 뒤에서 끝나는 헤더, 잘못된 찾아 바꾸기로 손상된 헤더처럼 실제로 발생하는 결함을 놓치게 됩니다.

```diff
+# Copyright 2026 The HuggingFace Team. All rights reserved.
+#
+# Licensed under the Apache License, Version 2.0 (the "License");
+# ...
 """PyTorch Acme model."""
```

### TRF029

modeling_\*.py와 modular_\*.py에서, `config`와 함께 이름이 명백히 설정 필드인 인수(hidden_size, num_attention_heads, intermediate_size, head_dim, num_hidden_layers, embed_dim, dropout, eps, patch_size, rope_theta, ...)를 받는 `__init__`을 표시합니다. 기본값이 `None`인 선택적 매개변수는 예외입니다. 이는 두 번째 출처가 아니라 재정의이며, MLP 클래스 하나가 MoE 모델의 밀집 너비와 전문가 너비를 모두 처리하는 방식입니다. `hidden_size: int = 1024` 같은 하드코딩된 기본값은 예외가 아닙니다. 호출자가 아무것도 전달하지 않으면 설정보다 우선하기 때문입니다. kosmos2는 허용 목록에 있습니다. 문서 페이지를 디렉터리 이름에서 도출할 수 없어 기준일로 예외를 인정할 수 없기 때문입니다. 이제 같은 숫자의 출처가 둘이 되고 호출자가 어느 쪽을 쓸지 고르므로, 설정을 편집해도 만들어지는 모델이 더 이상 바뀌지 않습니다. 또한 아키텍처에 관한 지식을 그것이 속하지 않는 모든 호출 위치로 밀어냅니다.

```diff
class AcmeAttention(nn.Module):
-    def __init__(self, config, embed_dim, num_heads, dropout):
+    def __init__(self, config, layer_idx=None):
         super().__init__()
-        self.embed_dim = embed_dim
-        self.num_heads = num_heads
+        self.embed_dim = config.hidden_size
+        self.num_heads = config.num_attention_heads

 class AcmeMLP(nn.Module):
     # an optional override is fine: omitting it reads the config
     def __init__(self, config, intermediate_size=None):
         super().__init__()
         self.intermediate_size = intermediate_size or config.intermediate_size
```

### TRF030

modeling_\*.py와 modular_\*.py에서, `config` 또는 `self.config`에서 시작해 세 단계 이상 깊은 어트리뷰트 체인을 표시합니다. `config.hidden_size`(한 단계)와 `config.text_config.hidden_size`(두 단계, 일반적인 하위 설정 접근)는 괜찮습니다. 한 줄에 위반 하나입니다. `config.diffusion_config.atom_encoder_config.hidden_size`까지 따라가는 모듈은 자신의 부분이 아니라 전체 설정 계층에 결합되므로, 재사용하거나 테스트하거나 다른 하위 설정을 줄 수 없습니다. 관련 하위 설정을 아래로 전달하면 체인이 한 단계로 줄어듭니다.

```diff
class AcmeAtomEncoder(nn.Module):
     def __init__(self, config):
         super().__init__()
-        self.norm = AcmeLayerNorm(config.diffusion_config.atom_encoder_config.hidden_size)
+        self.norm = AcmeLayerNorm(config.hidden_size)
```

### TRF031

modeling_\*.py와 modular_\*.py에서, 기본 클래스 중 이름이 `Output`으로 끝나는 것이 없는 최상위 `@dataclass`를 표시합니다. 단, 필수 필드가 두 개 이상이면 제외합니다. 이는 `ModelOutput`이 런타임에 거부하는 내부 인수 묶음입니다. 일반 출력 데이터클래스는 튜플처럼 인덱싱할 수 없고, `return_dict=False`에서 동작하지 않으며, @auto_docstring에 보이지 않으므로 필드가 생성된 API 문서에 나타나지 않습니다. ModelOutput은 이 세 가지를 모두 그냥 얻습니다.

```diff
@auto_docstring
 @dataclass
-class AcmeStructureOutput:
+class AcmeStructureOutput(ModelOutput):
     positions: torch.Tensor
     confidence: Optional[torch.Tensor] = None
```

### TRF032

modeling_\*.py와 modular_\*.py에서, 크기가 1e3 이상인 음수 리터럴로 호출한 masked_fill, masked_fill_, full, full_like, new_full을 표시합니다. 하드코딩된 -1e9는 float16에서 -inf로 오버플로하고 float32의 가장 작은 값과는 거리가 멀기 때문에, 같은 마스크가 dtype마다 다르게 동작하고 소프트맥스 뒤에 NaN을 만들 수 있습니다. `torch.finfo(dtype).min`은 실제로 실행 중인 dtype에서 표현할 수 있는 가장 작은 값입니다.

```diff
-attention_scores = attention_scores.masked_fill(~mask, -1e9)
+attention_scores = attention_scores.masked_fill(~mask, torch.finfo(attention_scores.dtype).min)
```

### TRF033

modeling_\*.py와 modular_\*.py에서, 이름이 `set_`으로 시작하는 메서드를 표시합니다. 단, PreTrainedModel 계약 메서드인 set_input_embeddings, set_output_embeddings, set_decoder, set_encoder, set_attn_implementation, set_default_language는 제외합니다. 세터는 동작이 호출 순서에 의존하게 만듭니다. 값이 설정에 없으므로 저장되지 않고, from_pretrained로 복원되지 않으며, 디바이스 맵이나 병렬 처리 계획에 보이지 않습니다. 사용자는 이를 호출해야 한다는 것을 알아야 하고, 잊어도 아무 알림이 없습니다.

```diff
class AcmeTriangleAttention(nn.Module):
-    def set_chunk_size(self, chunk_size):
-        self.chunk_size = chunk_size
+    def __init__(self, config):
+        super().__init__()
+        self.chunk_size = config.chunk_size
```

### TRF034

modeling_\*.py와 modular_\*.py에서, `nn.ModuleList(...)`에 인스턴스화된 로컬 정의 `*Layer`/`*Block` 클래스 중 기본 클래스 체인이 `GradientCheckpointingLayer`에 이르지 않는 것을 표시합니다. 모듈식 파일은 형제 모델로의 상대 임포트를 따라가며, 결정할 수 없는 체인은 판단을 보류합니다. 범위 밖인 것은 다음과 같습니다. `supports_gradient_checkpointing = True`를 설정하지 않아 레이어를 건너뛰는 대신 `gradient_checkpointing_enable()`에서 오류를 발생시키는 모델, 통계가 두 번 재계산될 `nn.BatchNorm*`/`nn.InstanceNorm*`이 있는 레이어, 그리고 `self.x = Y(...)`로 할당된 어텐션, 모듈레이션, 믹서 또는 SSM 모듈로 판단할 때 모델의 토큰 믹서가 아닌 스택입니다. `gradient_checkpointing_enable()`은 GradientCheckpointingLayer인 레이어만 감쌉니다. 본체에 있는 일반 nn.Module은 아무 알림 없이 건너뛰므로, 학습은 체크포인팅된 것처럼 보이지만 여전히 전체 활성화를 할당하고 OOM은 원인과 먼 곳에서 나타납니다. 그 밖의 곳(conv 백본, 디코딩 헤드)에서는 그 절충이 작성자의 판단이므로 규칙이 관여하지 않습니다.

```diff
-class AcmeDecoderLayer(nn.Module):
+class AcmeDecoderLayer(GradientCheckpointingLayer):
     def __init__(self, config, layer_idx):
         super().__init__()
```

### TRF035

modeling_\*.py, modular_\*.py, configuration_\*.py에서 코드가 있든 없든 `# noqa` 주석을 표시합니다. 모듈식 파일에서는 `F401`, `F821`, `F822`가 허용됩니다. 모듈식 파일은 사용하는 모든 이름을 의도적으로 정의하지 않는 생성 소스이므로, 변환기가 채우는 `__all__` 항목, 부모 모델에 있는 클래스, 다시 내보내기 위해 유지하는 임포트처럼 올바른 코드에서도 ruff의 정의되지 않은 이름 계열 규칙이 발생합니다. 이 코드만 지정한 `# noqa`는 건너뛰고, 다른 것도 지정했다면 남은 코드에 대해 보고합니다. 코드 없는 `# noqa`는 항상 보고하며, 모듈식 파일에서는 메시지가 다시 작성하는 대신 코드를 지정하도록 요청합니다. 모델 파일은 저장소의 린트 규칙을 따르는 일반 코드이므로, 억제는 근본적인 문제를 그대로 두었다는 뜻입니다. 코드 없는 `# noqa`는 그 줄에서 앞으로 생길 모든 위반도 숨깁니다. 대신 코드를 수정하세요.

```diff
-from ...modeling_utils import PreTrainedModel  # noqa: F401
+from ...modeling_utils import PreTrainedModel
```

### TRF036

modeling_\*.py와 modular_\*.py에서 모든 `nn.Sequential(...)` 생성을 표시합니다. Sequential은 자식의 이름을 위치로 지으므로 가중치가 `mlp.0.weight`와 `mlp.2.weight`에 놓입니다. 그러면 변환 매핑, _tied_weights_keys, 모든 병렬 처리 계획이 인덱스를 참조하게 되고, 레이어를 하나 삽입하면 그 뒤의 모든 이름이 바뀝니다. 또한 순전파를 숨기므로, 단계 사이의 dtype 캐스팅과 잔차가 일어나는 곳에서 보이지 않습니다.

```diff
-        self.mlp = nn.Sequential(
-            nn.Linear(config.hidden_size, config.intermediate_size),
-            nn.GELU(),
-            nn.Linear(config.intermediate_size, config.hidden_size),
-        )
+        self.fc1 = nn.Linear(config.hidden_size, config.intermediate_size)
+        self.act = ACT2FN[config.hidden_act]
+        self.fc2 = nn.Linear(config.intermediate_size, config.hidden_size)
```

### TRF037

modeling_\*.py와 modular_\*.py에서 einsum 호출을 표시하며, 식이 리터럴이면 그 식을 보고합니다. 기본적으로 비활성화되어 있습니다. 때로는 einsum이 축약을 표현하는 가장 명확한 방법이므로, 엄격한 규칙이 아니라 선택 사항입니다. einsum 식은 읽는 사람이 해독해야 하는 표기법으로 형상을 인코딩하며, 동적으로 만든 식은 어떤 축약이 실행되는지조차 숨깁니다. 명시적인 matmul/transpose 연산으로 펼치세요.

```diff
-        pair_bias = torch.einsum("bqhc,bkhc->bhqk", query_states, key_states)
+        pair_bias = query_states.permute(0, 2, 1, 3) @ key_states.permute(0, 2, 3, 1)
```

### TRF038

모든 modeling_\*.py, processing_\*.py, image_processing_\*.py, video_processing_\*.py, feature_extraction_\*.py, tokenization_\*.py 파일에 대응하는 tests/models/&lt;model&gt;/test_\*.py가 있는지 검사합니다(modeling_acme.py -> tests/models/acme/test_modeling_acme.py). 짝이 되는 test_modeling_\*.py의 ConfigTester가 다루는 configuration_\*.py와, 토크나이저를 통해 다루어지는 헬퍼인 tokenization_utils\*.py는 예외입니다. tokenization\_&lt;name&gt;\_fast.py는 느린 버전의 테스트 파일에 매핑됩니다. modular_\*.py는 한 번에 여러 계열을 정의할 수 있으므로 클래스를 이름 접미사로 분류합니다. XxxModel/XxxPreTrainedModel/XxxFor&lt;Task&gt;는 모델링, XxxImageProcessor(Fast)는 이미지 처리, XxxProcessor는 처리, XxxVideoProcessor는 비디오 처리, XxxFeatureExtractor는 특징 추출, XxxTokenizer(Fast)는 토큰화이고 XxxConfig는 건너뜁니다. 누락된 테스트 파일마다 위반을 하나씩 보고합니다. `# trf-ignore: TRF038`은 지원되지 않습니다. 리뷰에서 예외가 보이도록 `allowlist_models`를 사용하세요. 테스트 파일이 없는 소스 파일은 회귀를 검사할 수 없습니다. 손상된 순전파, 잘못된 변환 매핑, 특수 토큰을 빠뜨리는 토크나이저가 병합되어 무기한 손상된 채로 남을 수 있습니다. 무작위 가중치를 사용한 더미 설정이나 직접 작성한 작은 어휘면 이 중 무엇이든 시험하기에 충분합니다.

```diff
src/transformers/models/acme/modeling_acme.py
+tests/models/acme/test_modeling_acme.py
 src/transformers/models/acme/tokenization_acme.py
+tests/models/acme/test_tokenization_acme.py
```

### TRF039

`if is_*_available(): import ...` 블록(`is_vision_available() and is_torch_available()` 같은 조합 포함)을 찾아, 문자열 타입 힌트와 \_\_all\_\_을 포함해 파일의 다른 어디에서도 그 이름을 참조하지 않으면 임포트를 표시합니다. ruff의 사용되지 않는 임포트 검사는 이를 정리하지 않습니다. 임포트에 도달할 수 있으므로 블록 자체로는 문제가 없어 보이기 때문입니다. 리팩터링으로 PIL.Image, torch 등이 더 이상 필요하지 않게 되면, 가드로 보호된 임포트는 쓸모없는 짐이자 파일의 실제 의존성을 오해하게 하는 신호로 남습니다.

```diff
if is_vision_available():
-    from PIL import Image
```

### TRF040

modeling_\*.py와 modular_\*.py에서 @capture_outputs와 @can_return_tuple이 모두 붙은 메서드를 표시합니다. forward()에서 return_dict를 직접 분기하는 것을 다루는 TRF003을 보완합니다. 두 데코레이터 모두 return_dict를 꺼내므로 가장 바깥쪽 데코레이터만 실제 값을 봅니다. @capture_outputs가 이미 to_tuple 변환을 처리하므로 @can_return_tuple은 중복입니다.

```diff
-@can_return_tuple
 @merge_with_config_defaults
 @capture_outputs
 @auto_docstring
 def forward(self, x):
     return AcmeModelOutput(last_hidden_state=x)
```

### TRF041

modeling_\*.py와 modular_\*.py에서, 조건이 `config.*` 또는 `self.config.*` 어트리뷰트를 읽으면서 `# CODEPATH:` 주석이 없는 모든 `if`/`elif`와 조건식을 표시합니다. 주석은 분기 줄이나 바로 위의 연속된 주석 블록에 있으면 인정됩니다. 불리언 플래그뿐만 아니라 모든 설정 어트리뷰트가 대상입니다. 구조에 따른 예외는 다음과 같습니다. 테스트하는 필드 자체가 결과 중 하나인 `X if X is not None else fallback`은 `getattr(config, x, default)`를 길게 쓴 것이며 그래프를 나눌 수 없으므로 예외입니다. 가드, 즉 `else`가 없고 본문이 오류를 발생시키기만 하거나 경고/로깅만 하는 `if`도 한쪽이 중단되고 그 뒤로 갈라지는 것이 없으므로 예외입니다. None을 언급하는 것만으로는 예외가 되지 않습니다. `config.vision_config is not None`에도 여전히 메모가 필요합니다. 필드에 따른 예외는 체크포인트의 차이를 결정하지 않는 프레임워크 연결 요소입니다. 손실을 선택하는 `problem_type`, 활성화 함수를 찾는 `hidden_act`, `num_labels`, `use_cache`, `is_decoder`, 특수 토큰 ID, `summary_*` 헤드 설정이 여기에 해당합니다. 전체 목록은 `mlinter/trf041.py`의 `DEFAULT_EXEMPT_ATTRIBUTES`이며, 프로젝트마다 규칙 테이블의 `ignored_attributes = [...]`로 확장합니다. 모델은 0번 열에 모듈 수준 `# trf-ignore: TRF041 config.scale_embedding, config.auxiliary_loss`를 넣어 파일 전체에서 자체 필드를 예외로 지정합니다(`self.config.x`, `config.x`, `x`는 같은 필드). 필드를 하나 이상 지정해야 합니다. 필드가 없는 `# trf-ignore: TRF041`은 줄 단위 의미를 유지하며, 읽는 모든 필드가 예외일 때만 조건을 건너뜁니다. 설정으로 제어되는 분기는 같은 파일에 있는 두 번째 아키텍처이며, 코드만으로는 양쪽 모두 여전히 도달할 수 있는지 알 수 없습니다. 쓸모없는 실험적 분기가 여러 릴리스에 걸쳐 살아남는 이유입니다. 이 규칙은 분기를 금지하지 않습니다. Rust의 `// SAFETY:`처럼 각 쪽을 택하는 체크포인트를 그 옆에 적도록 요구합니다. 아무도 해당하는 체크포인트를 댈 수 없는 분기는 삭제해야 할 분기입니다.

```diff
+        # CODEPATH: ESMC-6B ships pre-normalised embeddings, the 300M/600M checkpoints do not.
         if config.use_embedding_norm:
             hidden_states = self.embedding_norm(hidden_states)

-        if config.msa_encoder_enabled:
-            hidden_states = self.msa_encoder(hidden_states)
+        # no released checkpoint sets msa_encoder_enabled -> branch removed
```

### TRF042

tests/models/\*/test_tokenization_\*.py에서, TokenizerTesterMixin을 상속하는 수집 대상 테스트 클래스를 파일이 정의하는지 검사합니다. 러너가 수집하는 클래스만 셉니다. `TestCase`를 기본 클래스로 하거나, 기본 클래스가 다른 모델의 테스트 클래스일 때 `*Test` 명명 규칙을 따르는 클래스입니다. 따라서 헬퍼만 있는 파일은 건너뛰며, 스위트를 믹스인한 헬퍼는 실제 테스트 클래스에 대한 규칙을 충족하지 않습니다. 상속은 같은 파일의 기본 클래스를 거쳐, 이름으로 임포트한 다른 모델의 토크나이저 테스트까지 추적하며, 결정할 수 없는 기본 클래스는 인정하지 않습니다. 스위트를 실행하지 않는 첫 번째 테스트 클래스에 보고합니다. `auto`는 허용 목록에 있습니다. test_tokenization_auto.py는 토크나이저가 아니라 AutoTokenizer 결정을 테스트하기 때문입니다. 인코딩/디코딩 왕복, 패딩과 잘라내기, 특수 토큰 처리, 추가된 토큰의 지속성, 저장/불러오기 동등성을 실제로 검사하는 곳이 TokenizerTesterMixin입니다. 직접 작성한 토큰 ID 리스트 몇 개만 단언하는 테스트는 토크나이저가 이 모든 면에서 손상되어 있어도 통과하며, 리뷰에서는 여전히 테스트된 것처럼 보입니다.

```diff
-class AcmeTokenizationTest(unittest.TestCase):
+class AcmeTokenizationTest(TokenizerTesterMixin, unittest.TestCase):
+    tokenizer_class = AcmeTokenizer
+    test_slow_tokenizer = True
```

### TRF043

이름이 Attention으로 끝나는 클래스의 forward 시그니처에 선언된 position_ids 매개변수를 표시합니다. position_ids는 플래시 어텐션의 패딩 없는 학습이 다운스트림에서 소비하므로 \*\*kwargs를 통해 흘러가야 합니다. 시그니처에 이름을 넣으면 어텐션 인터페이스가 읽기 전에 삼켜 버립니다. llama 표준은 position_embeddings와 \*\*kwargs를 전달합니다.

```diff
class AcmeAttention(nn.Module):
     def forward(
         self,
         hidden_states,
         position_embeddings,
         attention_mask=None,
-        position_ids=None,
         **kwargs: Unpack[TransformersKwargs],
     ):
```

### TRF044

modeling_\*.py와 modular_\*.py에 있는 모든 함수에서 이름이 cache_position인 매개변수를 표시합니다. cache_position은 v5에서 모든 모델에서 제거되었습니다. 이를 다시 도입하면(보통 v5 이전 소스에서 복사) 쓸모없는 인수가 모든 레이어를 거치게 됩니다. 캐시 업데이트는 위치를 전달하지 않는 cache.update(key_states, value_states, self.layer_idx)입니다.

```diff
def forward(
     self,
     hidden_states,
     cache=None,
-    cache_position=None,
     **kwargs,
 ):
-    key_states, value_states = cache.update(key_states, value_states, self.layer_idx, cache_position)
+    key_states, value_states = cache.update(key_states, value_states, self.layer_idx)
```

### TRF045

modeling_\*.py와 modular_\*.py의 forward 시그니처에 있는 이전 방식의 output_attentions, output_hidden_states, return_dict 매개변수를 표시합니다. 기준일 이전에 기여된 모델은 예외입니다. 출력 제어는 데코레이터 스택이 담당합니다. @capture_outputs는 설정을 기준으로 output_\* 플래그를 결정하고 _can_record_outputs를 통해 텐서를 기록하며, @can_return_tuple은 return_dict를 처리합니다. 시그니처에 선언하면 데코레이터에서 벗어나는 수동 플래그 전달이 다시 도입됩니다.

```diff
+@capture_outputs
 def forward(
     self,
     input_ids,
-    output_attentions=None,
-    output_hidden_states=None,
-    return_dict=None,
     **kwargs: Unpack[TransformersKwargs],
 ):
```

### TRF046

modeling_\*.py와 modular_\*.py의 forward 메서드에서 self 어트리뷰트에 할당하는 것을 표시합니다. forward 중에 쓴 상태는 배치 처리, torch.compile, 모듈에 관한 추론을 손상합니다. 이어지는 상태는 명시적으로 전달하고(캐시 객체, 생성 루프), 설정이나 정적 형상에만 의존하는 값은 \_\_init\_\_에 두어야 합니다.

```diff
def forward(self, hidden_states):
-    self.sequence_length = hidden_states.shape[1]
-    embeddings = self.compute_embeddings(self.sequence_length)
+    embeddings = self.compute_embeddings(hidden_states.shape[1])
```

### TRF047

image_processing_\*.py와 video_processing_\*.py의 preprocess, _preprocess, \_\_call\_\_, post_process\* 메서드에서 self 어트리뷰트에 할당하는 것을 표시합니다. 호출 사이에 상태를 유지하는 프로세서는 여러 번 전처리한 뒤 후처리하는 배치 처리를 손상합니다. 두 번째 전처리가 첫 번째 후처리에 필요한 상태를 덮어쓰기 때문입니다. 값을 반환하거나 메서드 체인을 통해 전달하세요.

```diff
def _preprocess(self, images, **kwargs):
-    self.original_sizes = [image.shape[-2:] for image in images]
+    original_sizes = [image.shape[-2:] for image in images]
     ...
+    return BatchFeature(data={"pixel_values": pixel_values, "original_sizes": original_sizes})
```

### TRF048

클래스 수준 _tied_weights_keys 선언의 리스트/튜플/집합 리터럴을 표시합니다. v5에서 _tied_weights_keys는 묶인 각 대상 매개변수를 원본에 매핑하는 딕셔너리로 바뀌었습니다. 리스트 형식은 어떤 매개변수가 원본인지 더 이상 알려 주지 않으므로 묶기, device_map 계산, 저장이 아무 알림 없이 잘못 동작합니다.

```diff
class AcmeForCausalLM(AcmePreTrainedModel):
-    _tied_weights_keys = ["lm_head.weight"]
+    _tied_weights_keys = {"lm_head.weight": "model.embed_tokens.weight"}
```

### TRF049

modeling_\*.py와 modular_\*.py의 \_\_init\_\_ 메서드에서 초기화 호출, 즉 nn.init.\* / init.\* 기본 함수와 자체 매개변수에 대한 제자리 초기화 함수(self.weight.data.normal_())를 표시합니다. 모델은 메타 디바이스에서 인스턴스화되므로 \_\_init\_\_에서 쓴 텐서 값은 불러오기 전에 버려집니다. 거기서만 초기화한 매개변수는 처음부터 파인튜닝하거나 메타 디바이스에서 다시 불러온 뒤에 무작위 내용을 담게 됩니다. \_\_init\_\_에서는 torch.empty로 할당하고 _init_weights에서 초기화하세요.

```diff
class AcmeEmbeddings(nn.Module):
     def __init__(self, config):
         super().__init__()
         self.position_embedding = nn.Parameter(torch.empty(config.num_positions, config.hidden_size))
-        nn.init.trunc_normal_(self.position_embedding, std=config.initializer_range)

 class AcmePreTrainedModel(PreTrainedModel):
     def _init_weights(self, module):
         super()._init_weights(module)
+        if isinstance(module, AcmeEmbeddings):
+            init.trunc_normal_(module.position_embedding, std=self.config.initializer_range)
```

### TRF050

이름이 Attention으로 끝나는 클래스의 \_\_init\_\_에서 \*RotaryEmbedding 클래스를 호출하는 것을 표시합니다. 모델은 rotary_emb 하나를 소유하고, inv_freq를 한 번 만들고, cos/sin을 position_embeddings로 아래로 전달합니다. 어텐션 레이어마다 로터리 모듈을 하나씩 두면 버퍼가 중복되고, 레이어마다 주파수를 다시 계산하며, 어텐션이 position_embeddings를 받는다는 계약에서 벗어납니다.

```diff
class AcmeAttention(nn.Module):
     def __init__(self, config, layer_idx):
         super().__init__()
-        self.rotary_emb = AcmeRotaryEmbedding(config)

 class AcmeModel(AcmePreTrainedModel):
     def __init__(self, config):
         super().__init__(config)
+        self.rotary_emb = AcmeRotaryEmbedding(config)
```

### TRF051

modeling_\*.py와 modular_\*.py에서 _attn_implementation 어트리뷰트와의 비교를 표시합니다. 백엔드 디스패치는 ALL_ATTENTION_FUNCTIONS.get_interface가 담당하고, 백엔드에 따른 텐서 조작(패딩, 형상 변경)은 integrations/ 아래의 공유 래퍼에 두어야 합니다. 인라인 분기는 모델 본문이 커널을 알아야 하게 만들고, 새 백엔드를 등록하면 손상됩니다.

```diff
-if self.config._attn_implementation == "flash_attention_2":
-    attn_output = flash_path(query_states, key_states, value_states)
-else:
-    attn_output = eager_path(query_states, key_states, value_states)
+attention_interface = ALL_ATTENTION_FUNCTIONS.get_interface(self.config._attn_implementation, eager_attention_forward)
+attn_output, attn_weights = attention_interface(self, query_states, key_states, value_states, ...)
```

### TRF052

modeling_\*.py와 modular_\*.py에서 _ATTENTION_CLASSES로 끝나는 이름에 대한 모듈 수준 할당을 표시합니다. 딕셔너리에서 고르는 백엔드별 어텐션 클래스는 인터페이스 이전의 관용구입니다. 거의 동일한 클래스가 서로 달라지고, ALL_ATTENTION_FUNCTIONS에 등록된 허브 어텐션 커널이 이 클래스들에는 적용되지 않습니다. 인터페이스를 통해 디스패치하는 어텐션 클래스 하나가 딕셔너리를 대체하므로, 이전 방식의 부모에서 이를 전파하지 마세요.

```diff
-ACME_ATTENTION_CLASSES = {
-    "eager": AcmeAttention,
-    "flash_attention_2": AcmeFlashAttention2,
-    "sdpa": AcmeSdpaAttention,
-}
+class AcmeAttention(nn.Module):
+    def forward(self, ...):
+        attention_interface = ALL_ATTENTION_FUNCTIONS.get_interface(self.config._attn_implementation, eager_attention_forward)
```

### TRF053

modeling_\*.py와 modular_\*.py에서, labels[..., 1:]처럼 슬라이싱으로 shift_logits/shift_labels(및 shifted_ 변형)를 만드는 할당을 표시합니다. 이미 시프트된 레이블을 받는 것(shift_labels = kwargs.pop("shift_labels", labels))은 올바른 관용구이므로 표시하지 않습니다. self.loss_function이 직접 레이블을 시프트하므로, 모델링 코드에서 미리 시프트하면 두 번 시프트된 타깃으로 학습하거나 별도의 손실 경로가 필요해집니다. 디코더 전용 모델은 원시 레이블을 전달하고 손실이 시프트하게 합니다. 인코더-디코더 모델은 반대입니다. 레이블이 앞에 붙은 디코더 시작 토큰으로 이미 시프트되어 있으므로, 손실이 다시 시프트하지 않도록 shift_labels=labels를 전달합니다.

```diff
if labels is not None:
-    shift_logits = logits[..., :-1, :].contiguous()
-    shift_labels = labels[..., 1:].contiguous()
-    loss = nn.functional.cross_entropy(shift_logits.view(-1, self.config.vocab_size), shift_labels.view(-1))
+    # decoder-only: labels are unshifted, the loss shifts them
+    loss = self.loss_function(logits=logits, labels=labels, vocab_size=self.config.vocab_size)
+    # encoder-decoder: labels are already shifted, hand them over as shift_labels
+    loss = self.loss_function(logits=logits, labels=labels, shift_labels=labels, vocab_size=self.config.vocab_size)
```

### TRF055

`config_class`, `config = SomeConfig` 할당, `config` 어노테이션이 없는 `<Model>PreTrainedModel`, 그리고 `config` 인수에 어노테이션이 없거나 다른 설정을 지정한 `__init__`을 표시합니다. 하위 설정으로 만드는 클래스(`AcmeTextModel(config.text_config)`)는 그 하위 설정을 선언해야 합니다. `modular_*.py` 파일은 생성되는 파일을 통해 검사합니다. `PreTrainedModel`은 `config` 어노테이션에서 `config_class`를 도출합니다. 할당이나 직접 작성한 `config_class`는 부모의 것을 유지하거나 그것에서 벗어나며, 일치하지 않는 `__init__`은 한 설정으로 모델을 만들면서 다른 설정을 내세우게 됩니다.

```diff
class Gemma4VisionModel(Gemma4PreTrainedModel):
     """The Gemma 4 Vision Encoder."""
-    config = Gemma4VisionConfig
+    config: Gemma4VisionConfig

-    def __init__(self, config):
+    def __init__(self, config: Gemma4VisionConfig):
```

### TRF056

modeling_\*.py와 modular_\*.py에서 모든 `forward` 안의 `.item()`과 `.tolist()` 호출을 표시합니다. `split(...)`의 분할 크기 인수로 들어가는 `.tolist()`는 예외입니다. torch.split에는 Python 정수가 필요하기 때문입니다. 두 호출 모두 텐서를 호스트로 다시 읽어 오며, dynamo는 이를 트레이싱할 수 없으므로 그래프가 끊어집니다.

```diff
-        for grid, item in zip(grid_thw.tolist(), split_items):
-            _, height, width = grid
-            merged.append(self.patch_merger(item, size=(height, width)))
+        for grid, item in zip(grid_thw, split_items):
+            merged.append(self.patch_merger(item, size=(grid[1], grid[2])))
```

### TRF057

공개 `PreTrainedModel` 서브클래스(`<Model>PreTrainedModel`, `<Model>Model`, `<Model>For<Task>`, 백본), `PreTrainedConfig` 서브클래스, `ModelOutput` 서브클래스, 이미지 프로세서, 비디오 프로세서, `ProcessorMixin` 서브클래스와 그 공개 메서드 `forward`, `get_image_features`, `get_video_features`, `get_audio_features`, `get_text_features`, `preprocess`, `__call__`에 `@auto_docstring`이 있는지 검사합니다. `modular_*.py`는 생성된 파일을 기준으로 검사합니다. 이것이 없으면 클래스와 메서드가 매개변수, 반환값, 예제 문서 없이 배포되므로 모델마다 직접 작성해야 합니다.

```diff
+@auto_docstring
 @dataclass
 class AcmeModelOutputWithPast(ModelOutput):
     logits: torch.Tensor | None = None

+@auto_docstring
 class AcmeForConditionalGeneration(AcmePreTrainedModel):
+    @auto_docstring
     def forward(self, input_ids, pixel_values=None, **kwargs):
         ...
```

### TRF058

modeling_\*.py와 modular_\*.py에서, 수신자가 무엇이든(`self` 또는 `layer.mamba` 같은 다른 모듈) 버퍼 이름이 문자열 리터럴인 `register_buffer("<name>", ...)` 호출을 표시합니다. 루프 안에서 레이어마다 버퍼를 하나씩 만드는 경우처럼 변수나 f-문자열로 계산한 이름은 동등한 어트리뷰트 할당이 없으므로 예외입니다. torch>=2.5부터 `nn.Buffer`는 `nn.Parameter`처럼 일반 어트리뷰트 할당으로 버퍼를 등록합니다. 메서드 호출로 만든 버퍼는 `__init__`을 실행한 부수 효과로만 존재하므로, 버퍼 하나를 조정하려는 모듈식 파일은 `__init__` 전체를 재정의해야 합니다. 어트리뷰트로 할당하면 그것만 상속하고 재정의할 수 있습니다.

```diff
-        self.register_buffer("inv_freq", inv_freq, persistent=False)
-        self.register_buffer(
-            "position_ids", torch.arange(config.max_position_embeddings).expand((1, -1)), persistent=False
-        )
+        self.inv_freq = nn.Buffer(inv_freq, persistent=False)
+        self.position_ids = nn.Buffer(torch.arange(config.max_position_embeddings).expand((1, -1)), persistent=False)
```

### TRF059

텐서 병렬 계획이 `moe_tp_experts`를 할당하는 모델 디렉터리에서, 라우팅되는 `*Experts` 클래스가 은닉 상태, top-k 인덱스, top-k 라우팅 가중치를 `forward`의 처음 세 위치 인수로 받는지 검사합니다. `selected_experts`와 `routing_weights` 같은 별칭도 허용됩니다. `MoeExpertsParallel`은 위치 인수 3에 그레이디언트 변환을 적용합니다. 시그니처가 다르면 아무 알림 없이 잘못된 텐서에 적용되거나 건너뜁니다.

```diff
class AcmeExperts(nn.Module):
-    def forward(self, hidden_states):
+    def forward(self, hidden_states, top_k_index, top_k_weights):
         ...
```

### TRF060

`src/transformers/models/` 아래의 `from transformers... import X`와 `import transformers...`를 표시하고 상대 형식(`from ...modeling_utils import X`)을 제안합니다. `convert_*.py` 스크립트는 건너뜁니다. 패키지 안의 절대 임포트는 지연 로딩되는 최상위 `transformers/__init__.py`를 거치므로 순환 임포트를 일으킬 수 있고, 설치된 다른 transformers 사본으로 결정될 수 있습니다.

```diff
-from transformers.modeling_utils import PreTrainedModel
-from transformers.models.acme.configuration_acme import AcmeConfig
-from transformers import initialization as init
+from ...modeling_utils import PreTrainedModel
+from .configuration_acme import AcmeConfig
+from ... import initialization as init
```

### TRF061

modular_\*.py에서 기본 클래스가 같은 파일의 앞부분에 정의된 클래스를 표시합니다. 다른 모델에서 임포트한 기본 클래스, `<Model>PreTrainedModel` 서브클래스, 하위 호환성 별칭은 표시하지 않습니다. 변환기는 다른 모델에서 임포트한 기본 클래스는 인라인하지만 같은 파일의 기본 클래스는 유지하므로, 생성된 모델링 파일에 상속이 남아 더 이상 클래스를 하나씩 읽을 수 없게 됩니다.

```diff
from ..llama.modeling_llama import LlamaDecoderLayer


 class AcmeDecoderLayer(LlamaDecoderLayer):
     pass


-class AcmeSparseDecoderLayer(AcmeDecoderLayer):
+class AcmeSparseDecoderLayer(LlamaDecoderLayer):
     def __init__(self, config, layer_idx):
         super().__init__(config, layer_idx)
         self.mlp = AcmeSparseMoeBlock(config)
```

### TRF062

`_init_weights` 안에서 호출된 제자리 `torch.nn.init` 초기화 함수(임포트 방식에 관계없이 `nn.init.normal_(...)`)를 표시합니다. `calculate_gain`처럼 값만 계산하는 헬퍼는 표시하지 않습니다. transformers의 `init` 함수는 체크포인트에서 이미 불러온 텐서를 건너뜁니다. `torch.nn.init`은 `from_pretrained` 중에 적용되는 패치에 의존하는데, 이름으로 임포트한 함수는 이를 벗어나므로 불러온 가중치가 아무 알림 없이 다시 초기화될 수 있습니다.

```diff
from torch import nn
+
+from ... import initialization as init


 def _init_weights(self, module):
     super()._init_weights(module)
     if isinstance(module, AcmeLayerScale):
-        nn.init.constant_(module.lambda1, self.config.layer_scale_init_value)
+        init.constant_(module.lambda1, self.config.layer_scale_init_value)
```

### TRF063

모델 파일이 임포트될 때 실행하는 모든 상대 임포트를 추적해, 임포트한 파일에 필요한 백엔드를 임포트하는 파일이 선언하지 않았으면 표시합니다. 선언은 기본 요구 사항, `__all__` 객체 중 가장 약한 `@requires`, 또는 `is_<backend>_available()` 가드로 합니다. `modular_*.py` 파일은 생성되는 파일을 통해 검사합니다. 지연 모듈은 선언된 백엔드가 설치되어 있으면 파일을 임포트합니다. 그 파일이 더 많은 것을 요구하는 형제 파일을 임포트하면 해당 환경에서 `from transformers import *`가 실패합니다. 비전만 필요한 프로세서가 torchvision 이미지 프로세서를 임포트하면 Pillow는 있지만 torch는 없는 설치 환경이 손상됩니다.

```diff
if is_vision_available():
-    from .image_processing_acme import AcmeImageProcessorKwargs
+    from .image_processing_pil_acme import AcmeImageProcessorKwargs

 @requires(backends=("vision",))
 class AcmeProcessor(ProcessorMixin):
```

### TRF064

processing_\*.py와 modular_\*.py에서, `_defaults`, `text_kwargs`, `images_kwargs`, `videos_kwargs`, `audio_kwargs`를 할당하거나 다시 어노테이션하는 `ProcessingKwargs` 서브클래스를 표시합니다. `ProcessingKwargs._defaults`는 사용 중단되었습니다. 기본값은 프로세서의 클래스 어트리뷰트이며 다른 어트리뷰트처럼 상속하고 재정의합니다. 사용 가능한 인수는 런타임에 하위 프로세서를 불러온 뒤에야 알 수 있으므로 모달리티 필드는 기본 타입을 유지합니다.

```diff
class AcmeProcessorKwargs(ProcessingKwargs, total=False):
-    images_kwargs: AcmeImagesKwargs
-    _defaults = {
-        "text_kwargs": {"padding": False},
-        "images_kwargs": {"num_crops": 4},
-    }
+    num_crops: int


 class AcmeProcessor(ProcessorMixin):
     valid_processor_kwargs = AcmeProcessorKwargs
+    text_kwargs = {"padding": False}
+    num_crops: int = 4
```

### TRF065

processing_\*.py에서, 직접 또는 다른 모델의 서브클래스를 통해 `ImagesKwargs`, `TextKwargs`, `AudioKwargs`, `VideosKwargs`를 확장하는 모든 클래스를 표시합니다. 하위 프로세서도 담는 modular_\*.py에서는 이름이 `<Model>ImageProcessorKwargs`, `<Model>VideoProcessorKwargs`, `<Model>VideoProcessorInitKwargs`, `<Model>AudioProcessorKwargs`인 서브클래스가 허용됩니다. 모달리티 kwargs는 하위 프로세서 파일(`image_processing_*.py`, `video_processing_*.py`, ...)에 두어야 합니다. processing_\*.py에서는 하위 프로세서를 동적으로 불러오므로 타입을 지정하지 않은 상태로 둡니다.

```diff
-class AcmeImagesKwargs(ImagesKwargs, total=False):
-    num_crops: int
-
-
 class AcmeProcessorKwargs(ProcessingKwargs, total=False):
-    images_kwargs: AcmeImagesKwargs
+    num_crops: int
```

### TRF066

파일의 암시적 요구 사항을 반복하거나, 메서드라면 그것을 감싸는 클래스의 명시적 요구 사항을 반복하는 `@requires`의 백엔드를 표시합니다. 대신 `@requires` 데코레이터로 작성할 수 있는 `requires_backends(...)`와, `@classmethod` 또는 `@staticmethod` 위에 놓인 `@requires`도 표시합니다. 기준일은 이전 모델을 데코레이터 위치 오류를 제외한 모든 것에서 예외로 합니다. 백엔드 요구 사항을 반복하면 메서드가 실제로 추가하는 의존성이 무엇인지 알기 어려워집니다. 함수 시작 부분의 무조건적인 검사는 의존성 메타데이터를 노출하고 함수를 호출할 때 검사를 수행하는 `@requires(backends=...)`에 두어야 합니다. `requires_backends`는 조건부 요구 사항에만 사용하세요. `@requires`는 일반 함수를 감싸므로, `@classmethod`나 `@staticmethod` 위에 있으면 대신 디스크립터를 감싸 모든 호출에서 `TypeError`가 발생합니다. 반드시 그 아래에 있어야 합니다.

```diff
# image_processing_pil_acme.py already requires vision.
-@requires(backends=("vision", "torch"))
+@requires(backends=("torch",))
 class AcmeImageProcessorPil(PilBackend):
-    @requires(backends=("torch",))
     def post_process(self, outputs):
         return outputs

+    @requires(backends=("scipy",))
     def refine(self, outputs):
-        requires_backends(self, ["scipy"])
         return outputs
```

### TRF067

modeling_\*.py와 modular_\*.py에서, 모든 은닉 상태를 켜는 호출(`output_hidden_states=True` 또는 `**kwargs`에서 설정) 뒤에 함수가 `.hidden_states[...]`를 인덱스로만 읽는 경우를 표시합니다. 튜플 전체를 사용하는 코드(순회, 슬라이싱, 쌓기, 반환)와 `@filter_output_hidden_states` 백본은 예외입니다. 모든 레이어의 은닉 상태가 호출이 반환될 때까지 살아 있으므로 최대 메모리가 깊이에 따라 증가합니다. `output_hidden_states`는 인덱스나 인덱스 리스트도 받아 그것만 캡처합니다. `**kwargs`를 전달하는 메서드에 `@select_hidden_states` 데코레이터를 붙이거나 인덱스를 직접 전달하세요.

```diff
+from ...utils.output_capturing import select_hidden_states
 ...
+    @select_hidden_states("vision_feature_layer")
     def get_image_features(self, pixel_values, vision_feature_layer=None, **kwargs):
-        kwargs["output_hidden_states"] = True
         image_outputs = self.vision_tower(pixel_values, return_dict=True, **kwargs)
         selected_image_feature = image_outputs.hidden_states[vision_feature_layer]
 ...
-        outputs = self.img_processor(img_embeds, output_hidden_states=True)
+        outputs = self.img_processor(img_embeds, output_hidden_states=self.layer_idx)
         return outputs.hidden_states[self.layer_idx]
```

### TRF068

각 `_no_split_modules` 항목을 모델링 파일이 정의하거나 임포트하는 클래스와 대조해 검사합니다. `modular_*.py` 파일은 디스크에 생성된 파일을 통해 검사하므로 린트하기 전에 다시 생성하세요. accelerate는 이 이름을 서브모듈 클래스 이름과 매칭합니다. 클래스가 아닌 이름은 절대 일치하지 않으므로 레이어가 여러 디바이스로 나뉠 수 있습니다. 보통 모듈식 파일이 `_no_split_modules`를 상속할 때 생깁니다. 변환기는 클래스가 아니라 접두사의 이름을 바꾸기 때문입니다.

```diff
class Qwen4ExpModel(Qwen3_5MoeModel):
-    # inherits ["Qwen3_5MoeDecoderLayer"] -> converted to "Qwen4ExpDecoderLayer", which does not exist
+    _no_split_modules = ["Qwen4ExpTextDecoderLayer"]
```


## 위반 억제하기

규칙 위반을 억제해야 한다면 아래 두 가지 방법 중 하나를 사용하세요.

### 인라인 억제

위반한 줄에 `# trf-ignore: RULE_ID` 주석을 추가하세요. 억제가 정당한 이유를 리뷰어가 이해할 수 있도록 설명을 넣으세요.

```py
# trf-ignore: TRF011 — mask is derived from self.config, not the layer
hidden_states = layer(hidden_states, attention_mask=mask_from_config)
```

코드에서 수정해야 할 위반을 숨기기 위해 `trf-ignore`를 사용하지 마세요.

### `allowlist_models`

바로 수정할 수 없는 레거시 코드가 있는 모델은 [mlinter rules.toml](https://github.com/huggingface/transformers-mlinter/blob/main/mlinter/rules.toml)에서 해당 규칙의 `allowlist_models` 리스트에 모델의 디렉터리 이름을 추가하세요.

```toml
[rules.TRF004]
allowlist_models = ["existing_model", "your_model_name"]
```
