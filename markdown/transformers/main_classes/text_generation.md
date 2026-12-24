<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 생성

각 프레임워크에는 해당 `GenerationMixin` 클래스에 구현된 텍스트 생성용 generate 메서드가 있습니다.

- PyTorch의 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 [`GenerationMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin)에 구현되어 있습니다.

[`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig) 클래스 인스턴스로 generate 메서드의 매개변수를 설정할 수 있습니다. 생성 메서드의 동작을 제어하는 생성 매개변수의 전체 목록은 이 클래스를 참고하세요.

모델의 생성 설정을 살펴보는 방법, 기본값, 매개변수를 임시로 변경하는 방법, 사용자 정의 생성 설정을 만들고 저장하는 방법을 알아보려면 [텍스트 생성 전략 가이드](../generation_strategies.md)를 참고하세요. 이 가이드는 토큰 스트리밍 같은 관련 기능을 사용하는 방법도 설명합니다.

## GenerationConfig


### `transformers.generation.GenerationConfig` {#transformers.generation.GenerationConfig}

```python
class transformers.generation.GenerationConfig(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L96)

생성 작업의 설정을 담는 클래스입니다. `generate` 호출은 텍스트 디코더, 텍스트-투-텍스트, 음성-투-텍스트, 비전-투-텍스트 모델에 대해 다음 생성 방법을 지원합니다.

- `num_beams=1`이고 `do_sample=False`이면 *탐욕적 디코딩*
- `num_beams=1`이고 `do_sample=True`이면 *다항 샘플링*
- `num_beams>1`이고 `do_sample=False`이면 *빔 서치 디코딩*
- `num_beams>1`이고 `do_sample=True`이면 *빔 서치 다항 샘플링*
- `assistant_model` 또는 `prompt_lookup_num_tokens`를 `.generate()`에 전달하면 *보조 디코딩*

디코딩 전략에 대해 자세히 알아보려면 [텍스트 생성 전략 가이드](../generation_strategies.md)를 참고하세요.

!!! tip

    이러한 플래그 중 상당수는 생성의 로짓이나 중지 기준을 제어합니다. 가능한 조작에 대한 전체 설명과 사용 예는 [생성 관련 클래스](https://huggingface.co/docs/transformers/internal/generation_utils)를 확인하세요.


참고: 여전히 `None`인 설정 필드는 생성 루프 중에 `GenerationConfig._get_default_generation_params()`로 재정의됩니다. 이러한 필드에 다른 값을 사용하려면 생성 설정에 명시적으로 설정하세요.

**매개변수:**

> 출력의 길이를 제어하는 매개변수

- **`max_length`** (`int`, *선택*):

    모델이 생성하는 토큰 수를 제어하는 데는 `max_new_tokens`를 권장합니다. `max_length`는 하위 호환성을 위해 유지됩니다.

- **`max_new_tokens`** (`int`, *선택*):

    프롬프트의 토큰 수를 제외하고 생성할 토큰의 최대 수입니다.

- **`min_length`** (`int`, *선택*):

    생성할 시퀀스의 최소 길이입니다. 입력 프롬프트의 길이 + `min_new_tokens`에 해당합니다. `min_new_tokens`도 설정하면 그 값이 이 값의 효과를 재정의합니다.

- **`min_new_tokens`** (`int`, *선택*):

    프롬프트의 토큰 수를 제외하고 생성할 토큰의 최소 수입니다.

- **`early_stopping`** (`bool` 또는 `str`, *선택*):

    빔 서치 같은 빔 기반 방법의 중지 조건을 제어합니다. 다음 값을 받습니다. `True`이면 완성된 후보가 `num_beams`개가 되는 즉시 생성을 중지합니다. `False`이면 휴리스틱을 적용해 더 나은 후보를 찾을 가능성이 매우 낮을 때 생성을 중지합니다. `"never"`이면 더 나은 후보가 있을 수 없을 때만 빔 서치 절차를 중지합니다(표준 빔 서치 알고리즘).

- **`max_time`** (`float`, *선택*):

    계산 실행을 허용할 최대 시간(초)입니다. 할당된 시간이 지난 뒤에도 생성은 현재 패스를 끝마칩니다.

- **`stop_strings`** (`str` 또는 `list[str]`, *선택*):

    모델이 출력하면 생성을 종료해야 하는 문자열 또는 문자열 리스트입니다.

> 사용하는 생성 전략을 제어하는 매개변수

- **`do_sample`** (`bool`):

    샘플링을 사용할지 여부입니다. 그렇지 않으면 탐욕적 디코딩을 사용합니다.

- **`num_beams`** (`int`, *선택*):

    빔 서치의 빔 수입니다. 1은 빔 서치를 하지 않는다는 뜻입니다.

- **`use_mtp`**:

    (`bool`): 모델이 지원하는 경우 다중 토큰 예측(MTP)을 사용할지 여부입니다.

> 캐시를 제어하는 매개변수

- **`use_cache`** (`bool`):

    디코딩 속도를 높이기 위해 모델이 과거의 마지막 키/값 어텐션을 사용해야 하는지 여부입니다(모델에 해당하는 경우).

- **`cache_implementation`** (`str`, *선택*):

    더 빠른 디코딩을 위해 `generate`에서 인스턴스화할 캐시 클래스의 이름입니다. 가능한 값은 다음과 같습니다.

    - `"dynamic"`: [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache)
    - `"static"`: [`StaticCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.StaticCache)
    - `"offloaded"`: [`DynamicCache(offloaded=True)`]
    - `"offloaded_static"`: [`StaticCache(offloaded=True)`]
    - `"quantized"`: [`QuantizedCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.QuantizedCache)

    지정하지 않으면 모델의 기본 캐시(대개 [`DynamicCache`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.DynamicCache))를 사용합니다. 자세한 내용은 [캐시 문서](../kv_cache.md)를 참고하세요.

- **`cache_config`** (`dict`, *선택*, 기본값 `None`):

    키-값 캐시 클래스에서 사용하는 인수는 `cache_config`로 전달할 수 있습니다.

- **`max_cache_len`** (`int`, *선택*):

    정적 캐시(`cache_implementation`을 `"static"` 또는 `"offloaded_static"`으로 설정)에서만 사용합니다. 현재 호출의 `max_length` 대신 이 길이로 캐시 크기를 미리 정합니다. 예상되는 가장 큰 호출에 맞춰 한 번 설정하면, 더 긴 프롬프트나 더 큰 `max_new_tokens`(이 상한까지)로 `generate()`를 반복 호출해도 재할당과 `torch.compile` 재컴파일을 일으키지 않고 같은 캐시를 재사용합니다.

> 모델 출력 로짓을 조작하는 매개변수

- **`temperature`** (`float`, *선택*):

    다음 토큰 확률을 조절하는 데 사용하는 값입니다. 이 값은 모델의 `generation_config.json` 파일에 설정됩니다. 설정하지 않으면 기본값은 1.0입니다.

- **`top_k`** (`int`, *선택*):

    top-k 필터링을 위해 유지할 가장 확률이 높은 어휘 토큰의 수입니다. 이 값은 모델의 `generation_config.json` 파일에 설정됩니다. 설정하지 않으면 기본값은 50입니다.

- **`top_p`** (`float`, *선택*):

    1보다 작은 float으로 설정하면, 확률의 합이 `top_p` 이상이 되는 가장 확률이 높은 토큰의 최소 집합만 생성에 유지합니다. 이 값은 모델의 `generation_config.json` 파일에 설정됩니다. 설정하지 않으면 기본값은 1.0입니다.

- **`min_p`** (`float`, *선택*):

    최소 토큰 확률로, 가장 가능성이 높은 토큰의 확률로 스케일링됩니다. 0과 1 사이의 값이어야 합니다. 일반적인 값은 0.01-0.2 범위이며, `top_p`를 0.99-0.8 범위로 설정하는 것과 비슷하게 선별적입니다(일반적인 `top_p` 값과 반대로 사용).

- **`top_h`** (`float`, *선택*):

    엔트로피 예산 스케일링 계수로, 샘플링할 때 분포의 엔트로피를 얼마나 보존할지 제어합니다. 0과 1 사이의 값이어야 합니다. 각 스텝에서 토큰을 확률순으로 정렬하고, *재정규화한* 엔트로피가 전체 분포 엔트로피의 `top_h`배 이하인 가장 작은 토큰 접두사를 유지합니다. 값이 작을수록(예: 0.2–0.5) 더 집중되고 결정론적인 출력이 나오고, 1.0에 가까울수록 무작위성과 다양성이 커집니다. 일반적인 값은 0.3–0.6 범위입니다.

- **`typical_p`** (`float`, *선택*):

    지역적 전형성은 이미 생성된 부분 텍스트가 주어졌을 때, 다음에 목표 토큰을 예측할 조건부 확률이 다음에 무작위 토큰을 예측할 기대 조건부 확률과 얼마나 비슷한지 측정합니다. 1보다 작은 float으로 설정하면, 확률의 합이 `typical_p` 이상이 되는 지역적으로 가장 전형적인 토큰의 최소 집합을 생성에 유지합니다. 자세한 내용은 [이 논문](https://huggingface.co/papers/2202.00666)을 참고하세요.

- **`epsilon_cutoff`** (`float`, *선택*):

    0과 1 사이(양 끝 제외)의 float으로 설정하면 조건부 확률이 `epsilon_cutoff`보다 큰 토큰만 샘플링합니다. 논문에서 제안하는 값은 모델 크기에 따라 3e-4에서 9e-4까지입니다. 자세한 내용은 [Truncation Sampling as Language Model Desmoothing](https://huggingface.co/papers/2210.15191)을 참고하세요.

- **`eta_cutoff`** (`float`, *선택*):

    에타 샘플링은 지역적 전형 샘플링과 엡실론 샘플링을 혼합한 것입니다. 0과 1 사이(양 끝 제외)의 float으로 설정하면, 토큰은 `eta_cutoff` 또는 `sqrt(eta_cutoff) * exp(-entropy(softmax(next_token_logits)))`보다 큰 경우에만 고려됩니다. 후자는 직관적으로 `sqrt(eta_cutoff)`로 스케일링한 기대 다음 토큰 확률입니다. 논문에서 제안하는 값은 모델 크기에 따라 3e-4에서 2e-3까지입니다. 자세한 내용은 [Truncation Sampling as Language Model Desmoothing](https://huggingface.co/papers/2210.15191)을 참고하세요.

- **`repetition_penalty`** (`float`, *선택*):

    반복 페널티의 매개변수입니다. 1.0은 페널티가 없다는 뜻입니다. 자세한 내용은 [이 논문](https://huggingface.co/papers/1909.05858)을 참고하세요.

- **`encoder_repetition_penalty`** (`float`, *선택*):

    encoder_repetition_penalty의 매개변수입니다. 원래 입력에 없는 시퀀스에 대한 지수 페널티입니다. 1.0은 페널티가 없다는 뜻입니다.

- **`length_penalty`** (`float`, *선택*):

    빔 기반 생성에 사용하는 길이에 대한 지수 페널티입니다. 시퀀스 길이의 지수로 적용되며, 이 값으로 시퀀스의 점수를 나눕니다. 점수는 시퀀스의 로그 우도(즉 음수)이므로 `length_penalty` > 0.0은 더 긴 시퀀스를 촉진하고, `length_penalty` < 0.0은 더 짧은 시퀀스를 유도합니다.

- **`no_repeat_ngram_size`** (`int`, *선택*):

    0보다 큰 int로 설정하면 해당 크기의 모든 n-그램은 한 번만 나타날 수 있습니다.

- **`bad_words_ids`** (`list[list[int]]`, *선택*):

    생성이 허용되지 않는 토큰 id 리스트의 리스트입니다. 추가 문서와 예제는 [`NoBadWordsLogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.NoBadWordsLogitsProcessor)를 확인하세요.

- **`renormalize_logits`** (`bool`):

    모든 로짓 프로세서(사용자 정의 프로세서 포함)를 적용한 뒤 로짓을 재정규화할지 여부입니다. 탐색 알고리즘은 점수 로짓이 정규화되어 있다고 가정하지만 일부 로짓 프로세서가 정규화를 깨뜨리므로, 이 플래그를 `True`로 설정하는 것을 적극 권장합니다.

- **`forced_bos_token_id`** (`int`, *선택*, 기본값 `model.config.forced_bos_token_id`):

    `decoder_start_token_id` 다음에 첫 번째로 생성되는 토큰으로 강제할 토큰의 id입니다. 첫 번째로 생성되는 토큰이 목표 언어 토큰이어야 하는 [mBART](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mbart) 같은 다국어 모델에 유용합니다.

- **`forced_eos_token_id`** (`int` 또는 list[int]`, *선택*, 기본값 `model.config.forced_eos_token_id`):

    `max_length`에 도달했을 때 마지막으로 생성되는 토큰으로 강제할 토큰의 id입니다. 선택적으로 리스트를 사용해 여러 *시퀀스 끝* 토큰을 설정할 수 있습니다.

- **`remove_invalid_values`** (`bool`):

    생성 메서드가 비정상 종료되지 않도록 모델에서 나올 수 있는 *nan* 및 *inf* 출력을 제거할지 여부입니다. `remove_invalid_values`를 사용하면 생성이 느려질 수 있습니다.

- **`exponential_decay_length_penalty`** (`tuple(int, float)`, *선택*):

    이 튜플은 일정량의 토큰을 생성한 뒤 지수적으로 증가하는 길이 페널티를 추가합니다. 튜플은 `(start_index, decay_factor)`로 구성되어야 합니다. 여기서 `start_index`는 페널티가 시작되는 위치를 나타내고 `decay_factor`는 지수 감쇠 계수를 나타냅니다.

- **`suppress_tokens`** (`list[int]`, *선택*):

    생성할 때 억제할 토큰의 리스트입니다. `SuppressTokens` 로짓 프로세서가 이 토큰의 로그 확률을 `-inf`로 설정해 샘플링되지 않게 합니다.

- **`begin_suppress_tokens`** (`list[int]`, *선택*):

    생성이 시작될 때 억제할 토큰의 리스트입니다. `SuppressBeginTokens` 로짓 프로세서가 이 토큰의 로그 확률을 `-inf`로 설정해 샘플링되지 않게 합니다. sequence_bias (`dict[tuple[int], float]`, *선택*)): 토큰 시퀀스를 편향 항에 매핑하는 딕셔너리입니다. 양의 편향은 시퀀스가 선택될 확률을 높이고 음의 편향은 그 반대입니다. 추가 문서와 예제는 [`SequenceBiasLogitsProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.SequenceBiasLogitsProcessor)를 확인하세요.

- **`token_healing`** (`bool`):

    프롬프트의 끝부분 토큰을 적절한 확장으로 바꿔 복구합니다. 탐욕적 토큰화 편향의 영향을 받는 프롬프트의 완성 품질을 높입니다.

- **`guidance_scale`** (`float`, *선택*):

    분류기 없는 가이던스(CFG)의 가이던스 스케일입니다. CFG는 `guidance_scale > 1`로 설정하면 활성화됩니다. 가이던스 스케일이 높을수록 모델이 입력 프롬프트와 더 밀접하게 연결된 샘플을 생성하도록 유도하지만, 대개 품질이 떨어집니다.

- **`watermarking_config`** (`BaseWatermarkingConfig` 또는 `dict`, *선택*):

    무작위로 선택한 "녹색" 토큰 집합에 작은 편향을 추가해 모델 출력에 워터마크를 넣는 데 사용하는 인수입니다. 자세한 내용은 [`SynthIDTextWatermarkingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.SynthIDTextWatermarkingConfig)와 [`WatermarkingConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.WatermarkingConfig)의 문서를 참고하세요. `Dict`로 전달하면 `ngram_len`이 포함된 경우 `SynthIDTextWatermarkingConfig`로, 그렇지 않으면 `WatermarkingConfig`로 변환됩니다.

> generate의 출력 변수를 정의하는 매개변수

- **`num_return_sequences`** (`int`, *선택*):

    배치의 각 요소에 대해 독립적으로 계산해 반환하는 시퀀스의 수입니다.

- **`output_attentions`** (`bool`):

    모든 어텐션 레이어의 어텐션 텐서를 반환할지 여부입니다. 자세한 내용은 반환되는 텐서의 `attentions`를 참고하세요.

- **`output_hidden_states`** (`bool`):

    모든 레이어의 은닉 상태를 반환할지 여부입니다. 자세한 내용은 반환되는 텐서의 `hidden_states`를 참고하세요.

- **`output_scores`** (`bool`):

    예측 점수를 반환할지 여부입니다. 자세한 내용은 반환되는 텐서의 `scores`를 참고하세요.

- **`output_logits`** (`bool`):

    처리되지 않은 예측 로짓 점수를 반환할지 여부입니다. 자세한 내용은 반환되는 텐서의 `logits`를 참고하세요.

- **`return_dict_in_generate`** (`bool`):

    생성된 시퀀스만 반환하는 대신 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput)을 반환할지 여부입니다. 생성 캐시(`use_cache`가 `True`일 때)나 선택적 출력(`output_`으로 시작하는 플래그 참고)을 반환하려면 이 플래그를 `True`로 설정해야 합니다.

> 생성할 때 사용할 수 있는 특수 토큰

- **`pad_token_id`** (`int`, *선택*):

    *패딩* 토큰의 id입니다.

- **`bos_token_id`** (`int`, *선택*):

    *시퀀스 시작* 토큰의 id입니다.

- **`eos_token_id`** (`Union[int, list[int]]`, *선택*):

    *시퀀스 끝* 토큰의 id입니다. 선택적으로 리스트를 사용해 여러 *시퀀스 끝* 토큰을 설정할 수 있습니다.

> 인코더-디코더 모델 전용 생성 매개변수

- **`encoder_no_repeat_ngram_size`** (`int`, *선택*):

    0보다 큰 int로 설정하면 `encoder_input_ids`에 나타나는 해당 크기의 모든 n-그램은 `decoder_input_ids`에 나타날 수 없습니다.

- **`decoder_start_token_id`** (`int` 또는 `list[int]`, *선택*):

    인코더-디코더 모델이 *bos*와 다른 토큰으로 디코딩을 시작하는 경우, 해당 토큰의 id 또는 길이가 `batch_size`인 리스트입니다. 리스트를 지정하면 배치의 요소마다 다른 시작 id를 사용할 수 있습니다(예: 한 배치에 목표 언어가 서로 다른 다국어 모델).

> 보조 생성 전용 생성 매개변수

- **`is_assistant`** (`bool`):

    모델이 보조(초안) 모델인지 여부입니다.

- **`num_assistant_tokens`** (`int`, *선택*):

    각 반복에서 목표 모델이 확인하기 전에 보조 모델이 생성할 _추측 토큰_의 수를 정의합니다. `num_assistant_tokens` 값이 클수록 생성이 더 _추측적_이 됩니다. 보조 모델의 성능이 좋으면 속도가 더 크게 향상될 수 있고, 보조 모델에 많은 수정이 필요하면 속도 향상이 줄어듭니다.

- **`num_assistant_tokens_schedule`** (`str`, *선택*):

    추론 중에 최대 보조 토큰 수를 변경하는 스케줄을 정의합니다.

    - `"heuristic"`: 모든 추측 토큰이 올바르면 `num_assistant_tokens`를 2만큼 늘리고, 그렇지 않으면 1만큼 줄입니다.
        `num_assistant_tokens` 값은 같은 보조 모델을 사용하는 여러 생성 호출에 걸쳐 유지됩니다.
    - `"heuristic_transient"`: `"heuristic"`과 같지만 생성 호출이 끝날 때마다 `num_assistant_tokens`가 초깃값으로 재설정됩니다.
    - `"constant"`: 생성 중에 `num_assistant_tokens`가 변하지 않습니다

- **`assistant_confidence_threshold`** (`float`, *선택*):

    보조 모델의 신뢰도 임곗값입니다. 현재 토큰에 대한 보조 모델의 예측 신뢰도가 이 임곗값보다 낮으면, _추측 토큰_의 수(`num_assistant_tokens`로 정의)에 아직 도달하지 않았더라도 보조 모델은 현재 토큰 생성 반복을 중지합니다. 보조 모델의 신뢰도 임곗값은 불필요한 초안 및 목표 순전파의 수를 줄이기 위해 추측 반복 내내 조정되며, 거짓 음성을 피하는 쪽으로 치우쳐 있습니다. `assistant_confidence_threshold` 값은 같은 보조 모델을 사용하는 여러 생성 호출에 걸쳐 유지됩니다. 이는 Dynamic Speculation Lookahead Accelerates Speculative Decoding of Large Language Models <https://huggingface.co/papers/2405.04304>의 동적 추측 선행 탐색(dynamic speculation lookahead)의 비지도 버전입니다.

- **`prompt_lookup_num_tokens`** (`int`, *선택*):

    후보 토큰으로 출력할 토큰 수입니다.

- **`max_matching_ngram_size`** (`int`, *선택*):

    프롬프트에서 매칭할 때 고려할 최대 n-그램 크기입니다. 제공하지 않으면 기본값은 2입니다.

- **`assistant_early_exit`** (`int`, *선택*):

    양의 정수로 설정하면 모델의 조기 종료를 보조 모델로 사용합니다. 조기 종료를 지원하는 모델(즉 중간 레이어의 로짓을 LM 헤드로 해석할 수 있는 모델)에서만 사용할 수 있습니다.

- **`assistant_lookbehind`** (`int`, *선택*):

    양의 정수로 설정하면 토큰을 올바르게 정렬하기 위해 재인코딩 과정에서 마지막 `assistant_lookbehind`개의 보조 토큰을 추가로 고려합니다. 추측 디코딩에서 토크나이저가 서로 다를 때만 사용할 수 있습니다. 자세한 내용은 이 [블로그](https://huggingface.co/blog/universal_assisted_generation)를 참고하세요.

- **`target_lookbehind`** (`int`, *선택*):

    양의 정수로 설정하면 토큰을 올바르게 정렬하기 위해 재인코딩 과정에서 마지막 `target_lookbehind`개의 목표 토큰을 추가로 고려합니다. 추측 디코딩에서 토크나이저가 서로 다를 때만 사용할 수 있습니다. 자세한 내용은 이 [블로그](https://huggingface.co/blog/universal_assisted_generation)를 참고하세요.

- **`assistant_ensemble_weight`** (`float`, *선택*):

    추측 디코딩에서 정적 앙상블 검증을 활성화합니다. `(0.0, 1.0)` 안의 값으로 설정하면 검증기가 `p_target` 대신 혼합 `w * p_target + (1 - w) * q_draft`를 기준으로 토큰을 수락하며, 제어된 분포 편향을 감수하고 더 높은 수락률을 얻습니다. 기본값은 `None`이며 디코딩을 무손실로 유지합니다. 보조 모델이 로짓을 반환해야 하므로 프롬프트 조회 디코딩과는 호환되지 않습니다.

- **`speculation_type`** (`str`, *선택*):

    요청하는 추측 유형입니다. 허용되는 값은 `dflash`입니다.

> 성능 및 컴파일과 관련된 매개변수

- **`compile_config`** (CompileConfig, *선택*):

    컴파일 가능한 캐시를 사용하는 경우, 더 빠른 추론을 위해 `generate`가 순전파를 `compile`하는 방식을 제어합니다.

- **`disable_compile`** (`bool`):

    순전파의 자동 컴파일을 비활성화할지 여부입니다. 자동 컴파일은 컴파일 가능한 캐시를 사용하는 것을 포함해 특정 기준을 충족할 때 일어납니다. 이 플래그를 사용해야 한다면 이슈를 열어 주세요.

#### `from_pretrained` {#transformers.generation.GenerationConfig.from_pretrained}

```python
from_pretrained(
    pretrained_model_name: str | os.PathLike,
    config_file_name: str | os.PathLike | None = None,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    **kwargs,
) -> 'GenerationConfig'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L958)

생성 설정 파일에서 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)를 인스턴스화합니다.

**매개변수:**

- **`pretrained_model_name`** (`str` 또는 `os.PathLike`):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 모델 설정의 *모델 id*.
    - [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig.save_pretrained) 메서드로 저장한 설정 파일이 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.

- **`config_file_name`** (`str` 또는 `os.PathLike`, *선택*, 기본값 `"generation_config.json"`):

    `pretrained_model_name`에서 불러올 생성 설정 JSON 파일의 이름입니다.

- **`cache_dir`** (`str` 또는 `os.PathLike`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 설정을 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    설정 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}.` 프록시는 요청마다 사용됩니다.

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`return_unused_kwargs`** (`bool`, *선택*, 기본값 `False`):

    `False`이면 이 함수는 최종 설정 객체만 반환합니다.

    `True`이면 `Tuple(config, unused_kwargs)`를 반환합니다. 여기서 *unused_kwargs*는 키가 설정 어트리뷰트가 아닌 키/값 쌍, 즉 `kwargs` 중 `config`를 업데이트하는 데 사용되지 않아 무시되는 부분으로 이루어진 딕셔너리입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    kwargs에서 키가 설정 어트리뷰트인 값은 불러온 값을 재정의하는 데 사용됩니다. 키가 설정 어트리뷰트가 *아닌* 키/값 쌍의 동작은 `return_unused_kwargs` 키워드 매개변수로 제어합니다.

**반환값:** [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)

이 사전 학습된 모델에서 인스턴스화한 설정 객체.

**예제:**

```python
>>> from transformers import GenerationConfig

>>> # Download configuration from huggingface.co and cache.
>>> generation_config = GenerationConfig.from_pretrained("openai-community/gpt2")

>>> # E.g. config was saved using *save_pretrained('./test/saved_model/')*
>>> generation_config.save_pretrained("./test/saved_model/")
>>> generation_config = GenerationConfig.from_pretrained("./test/saved_model/")

>>> # You can also specify configuration names to your generation configuration file
>>> generation_config.save_pretrained("./test/saved_model/", config_file_name="my_configuration.json")
>>> generation_config = GenerationConfig.from_pretrained("./test/saved_model/", "my_configuration.json")

>>> # If you'd like to try a minor variation to an existing configuration, you can also pass generation
>>> # arguments to `.from_pretrained()`. Be mindful that typos and unused arguments will be ignored
>>> generation_config, unused_kwargs = GenerationConfig.from_pretrained(
...     "openai-community/gpt2", top_k=1, foo=False, do_sample=True, return_unused_kwargs=True
... )
>>> generation_config.top_k
1

>>> unused_kwargs
{'foo': False}
```

#### `from_model_config` {#transformers.generation.GenerationConfig.from_model_config}

```python
from_model_config(model_config: Union['PreTrainedConfig', dict]) -> 'GenerationConfig'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L1296)

[`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)에서 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)를 인스턴스화합니다. 이 함수는 생성 매개변수를 포함할 수 있는 레거시 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig) 객체를 독립적인 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)로 변환할 때 유용합니다.

**매개변수:**

- **`model_config`** (`PreTrainedConfig | dict`):

    생성 설정을 인스턴스화하는 데 사용할 모델 설정입니다.

**반환값:** [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)

해당 매개변수로 인스턴스화한 설정 객체.

#### `save_pretrained` {#transformers.generation.GenerationConfig.save_pretrained}

```python
save_pretrained(
    save_directory: str | os.PathLike,
    config_file_name: str | os.PathLike | None = None,
    push_to_hub: bool = False,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L896)

생성 설정 객체를 `save_directory` 디렉터리에 저장해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig.from_pretrained) 클래스 메서드로 다시 불러올 수 있게 합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    설정 JSON 파일을 저장할 디렉터리입니다(없으면 생성됩니다).

- **`config_file_name`** (`str` 또는 `os.PathLike`, *선택*, 기본값 `"generation_config.json"`):

    `save_directory`에 저장할 생성 설정 JSON 파일의 이름입니다.

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

#### `update` {#transformers.generation.GenerationConfig.update}

```python
update(defaults_only=False, allow_custom_entries=False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L1345)

기존 어트리뷰트와 일치하는 경우 이 클래스 인스턴스의 어트리뷰트를 `kwargs`의 어트리뷰트로 업데이트하고, 사용되지 않은 모든 kwargs를 반환합니다.

**매개변수:**

- **`defaults_only`** (`bool`, *선택*, 기본값 `False`):

    설정의 모든 키를 `kwargs`로 업데이트할지, `None`(즉 기본값)으로 설정된 키만 업데이트할지 여부입니다.

- **`allow_custom_entries`** (`bool`, *선택*, 기본값 `False`):

    현재 설정에 없는 경우 `kwargs`로 사용자 정의 항목을 설정에 업데이트하도록 허용할지 여부입니다.

- **`kwargs`** (`dict[str, Any]`):

    이 클래스를 업데이트해 볼 어트리뷰트의 딕셔너리입니다.

**반환값:** `dict[str, Any]`

인스턴스를 업데이트하는 데 사용되지 않은 모든 키-값 쌍을 담은 딕셔너리.

#### `validate` {#transformers.generation.GenerationConfig.validate}

```python
validate(strict=False, user_set_attributes: set[str] | None = None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L653)

[`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig) 인스턴스의 어트리뷰트 값을 검증합니다. 설정 인스턴스만으로 잘못되었음을 감지할 수 있는 매개변수화가 있으면 예외를 발생시킵니다.

생성 길이와 관련된 매개변수처럼 다른 입력이나 모델에 따라 달라질 수 있어 여기에서 검증하지 않는 일부 매개변수는 generate 런타임에 검증하는 것이 가장 좋습니다.

**매개변수:**

- **`strict`** (bool):

    True이면 발견된 모든 문제에 대해 예외를 발생시킵니다. False이면 문제를 로깅하기만 합니다.

- **`user_set_attributes`** (set[str], *선택*):

    호출자가 명시적으로 제공한 어트리뷰트의 이름입니다. 제공하면 충돌하는 플래그 조합(예: `do_sample=False`인데 샘플링 전용 플래그가 설정된 경우)에 대한 "사소한 문제" 경고는 충돌하는 플래그가 이 집합에 있을 때만 발생하므로, 값이 모델의 기본 `generation_config.json`에서 상속된 경우의 불필요한 경고를 피할 수 있습니다. `None`이면 설정된 모든 어트리뷰트를 사용자가 설정한 것으로 간주합니다(`validate()`를 직접 호출할 때의 하위 호환 동작).

#### `get_generation_mode` {#transformers.generation.GenerationConfig.get_generation_mode}

```python
get_generation_mode(
    assistant_model: Optional['PreTrainedModel'] = None,
) -> GenerationMode
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/configuration_utils.py#L540)

[`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig) 인스턴스가 유발하는 생성 모드를 반환합니다.

**매개변수:**

- **`assistant_model`** (`PreTrainedModel`, *선택*):

    보조 생성에 사용할 보조 모델입니다. 설정하면 생성 모드는 보조 생성이 됩니다.

**반환값:** `GenerationMode`

인스턴스가 유발하는 생성 모드.


## GenerationMixin


### `transformers.GenerationMixin` {#transformers.GenerationMixin}

```python
class transformers.GenerationMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L529)

자기회귀 텍스트 생성을 위한 모든 함수를 담은 클래스로, 모델 클래스에서 믹스인으로 사용합니다. 이 클래스를 상속하면 초기화할 때 `GenerationConfig`를 불러오거나 `transformers` CI에서 `generate` 관련 테스트가 실행되도록 하는 등 모델이 특별한 생성 관련 동작을 갖게 됩니다.

모델 클래스는 `generate` 같은 메서드를 호출할 수 있게 하려면 `GenerationMixin`을 상속해야 합니다. 또는 직접적이든 간접적이든 `GenerationMixin`에 의존하면서 `generate` 같은 공개 메서드와 거의 같은 인터페이스를 공유하는 사용자 정의 `generate` 메서드를 정의한 경우에도 상속해야 합니다. 세 가지 예는 다음과 같습니다.

- `LlamaForCausalLM`은 `generate`와 믹스인의 다른 공개 메서드를 호출할 수 있게 하려면 `GenerationMixin`을 상속해야 합니다.
- `BlipForQuestionAnswering`에는 `GenerationMixin.generate`와 거의 같은 인터페이스를 공유하는 사용자 정의 `generate`
     메서드가 있습니다(추가 인수가 몇 개 있고 출력은 같음). 이 함수도 내부 모델을 통해 `GenerationMixin.generate`를 간접적으로
     호출합니다. 따라서 `BlipForQuestionAnswering`은 코드베이스의 모든 생성 관련 자동화의 이점을 얻으려면
     `GenerationMixin`을 상속해야 합니다.
- `BarkModel`에는 사용자 정의 `generate` 메서드가 있고 내부 모델 중 하나가 `GenerationMixin.generate`를 호출합니다.
      하지만 `BarkModel`의 `generate`는 `GenerationMixin.generate`와 같은 인터페이스를 공유하지 않습니다. 이 경우 `generate`
      인터페이스를 깨뜨리므로 `BarkModel`은 `GenerationMixin`을 상속하지 않아야 합니다.

이 클래스는 다음에 사용할 수 있는 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)를 제공합니다.

- `num_beams=1`이고 `do_sample=False`이면 *탐욕적 디코딩*
- `num_beams=1`이고 `do_sample=True`이면 *다항 샘플링*
- `num_beams>1`이고 `do_sample=False`이면 *빔 서치 디코딩*
- `num_beams>1`이고 `do_sample=True`이면 *빔 서치 다항 샘플링*
- `assistant_model` 또는 `prompt_lookup_num_tokens`를 `.generate()`에 전달하면 *보조 디코딩*

디코딩 전략에 대해 자세히 알아보려면 [텍스트 생성 전략 가이드](../generation_strategies.md)를 참고하세요.

#### `generate` {#transformers.GenerationMixin.generate}

```python
generate(
    inputs: torch.Tensor | None = None,
    generation_config: GenerationConfig | None = None,
    logits_processor: LogitsProcessorList | None = None,
    stopping_criteria: StoppingCriteriaList | None = None,
    prefix_allowed_tokens_fn: Callable[[int, torch.Tensor], list[int]] | None = None,
    synced_gpus: bool | None = None,
    assistant_model: Optional['PreTrainedModel'] = None,
    streamer: Optional['BaseStreamer'] = None,
    negative_prompt_ids: torch.Tensor | None = None,
    negative_prompt_attention_mask: torch.Tensor | None = None,
    custom_generate: str | Callable | None = None,
    **kwargs,
) -> GenerateOutput | torch.LongTensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L2584)

언어 모델링 헤드가 있는 모델에 대해 토큰 id 시퀀스를 생성합니다.

!!! warning

    생성을 제어하는 대부분의 매개변수는 `generation_config`에서 설정하며, 전달하지 않으면 모델의 기본 생성 설정을 사용합니다. generate()에 해당 매개변수를 전달해 모든 `generation_config`를 재정의할 수 있습니다. 예: `.generate(inputs, num_beams=4, do_sample=True)`.

    생성 전략의 개요와 코드 예제는 [다음 가이드](../generation_strategies.md)를 확인하세요.


**매개변수:**

- **`inputs`** (모달리티에 따라 형상이 달라지는 `torch.Tensor`, *선택*):

    생성의 프롬프트 또는 인코더의 모델 입력으로 사용하는 시퀀스입니다. `None`이면 메서드가 `bos_token_id`와 배치 크기 1로 초기화합니다. 디코더 전용 모델의 경우 `inputs`는 `input_ids` 형식이어야 합니다. 인코더-디코더 모델의 경우 *inputs*는 `input_ids`, `input_values`, `input_features`, `pixel_values` 중 무엇이든 나타낼 수 있습니다.

- **`generation_config`** ([`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig), *선택*):

    생성 호출의 기본 매개변수화로 사용할 생성 설정입니다. generate에 전달된 `**kwargs` 중 `generation_config`의 어트리뷰트와 일치하는 것이 이를 재정의합니다. `generation_config`를 제공하지 않으면 기본값을 사용하며, 불러오기 우선순위는 다음과 같습니다. 1) `generation_config.json` 모델 파일이 있으면 그 파일, 2) 모델 설정. 지정하지 않은 매개변수는 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)의 기본값을 상속하므로, 생성의 매개변수를 설정하려면 해당 문서를 확인해야 합니다.

- **`logits_processor`** (`LogitsProcessorList`, *선택*):

    인수와 생성 설정으로 구성된 기본 로짓 프로세서를 보완하는 사용자 정의 로짓 프로세서입니다. 인수나 생성 설정으로 이미 생성된 로짓 프로세서를 전달하면 오류가 발생합니다. 이 기능은 고급 사용자를 위한 것입니다.

- **`stopping_criteria`** (`StoppingCriteriaList`, *선택*):

    인수와 생성 설정으로 구성된 기본 중지 기준을 보완하는 사용자 정의 중지 기준입니다. 인수나 생성 설정으로 이미 생성된 중지 기준을 전달하면 오류가 발생합니다. 중지 기준이 `scores` 입력에 의존하면 `generate`에 `return_dict_in_generate=True, output_scores=True`를 전달하세요. 이 기능은 고급 사용자를 위한 것입니다.

- **`prefix_allowed_tokens_fn`** (`Callable[[int, torch.Tensor], list[int]]`, *선택*):

    제공하면 이 함수는 각 스텝에서 빔 서치를 허용된 토큰으로만 제한합니다. 제공하지 않으면 제약을 적용하지 않습니다. 이 함수는 배치 ID `batch_id`와 `input_ids`라는 두 인수를 받습니다. 배치 ID `batch_id`와 이전에 생성된 토큰 `inputs_ids`를 조건으로 다음 생성 스텝에 허용되는 토큰의 리스트를 반환해야 합니다. 이 인수는 [Autoregressive Entity Retrieval](https://huggingface.co/papers/2010.00904)에서 설명한 것처럼 접두사를 조건으로 하는 제약 생성에 유용합니다.

- **`synced_gpus`** (`bool`, *선택*):

    max_length까지 while 루프를 계속 실행할지 여부입니다. 재정의하지 않으면, 여러 GPU로 `FullyShardedDataParallel` 또는 DeepSpeed ZeRO Stage 3을 사용하는 경우 한 GPU가 다른 GPU보다 먼저 생성을 끝냈을 때의 교착 상태를 피하기 위해 이 플래그가 `True`로 설정됩니다. 그렇지 않으면 기본값은 `False`입니다.

- **`assistant_model`** (`PreTrainedModel`, *선택*):

    생성을 가속하는 데 사용할 수 있는 보조 모델입니다. 보조 모델은 정확히 같은 토크나이저를 가져야 합니다. 보조 모델로 후보 토큰을 예측하는 것이 generate를 호출하는 모델로 생성을 실행하는 것보다 훨씬 빠를 때 가속이 이루어집니다. 따라서 보조 모델은 훨씬 더 작아야 합니다.

- **`streamer`** (`BaseStreamer`, *선택*):

    생성된 시퀀스를 스트리밍하는 데 사용할 스트리머 객체입니다. 생성된 토큰은 `streamer.put(token_ids)`를 통해 전달되며, 이후의 모든 처리는 스트리머가 담당합니다.

- **`negative_prompt_ids`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`, *선택*):

    CFG 같은 일부 프로세서에 필요한 네거티브 프롬프트입니다. 배치 크기는 입력 배치 크기와 일치해야 합니다. 실험적 기능이며 향후 버전에서 호환성을 깨는 API 변경이 있을 수 있습니다.

- **`negative_prompt_attention_mask`** (형상이 `(batch_size, sequence_length)`인 `torch.LongTensor`, *선택*):

    `negative_prompt_ids`의 Attention_mask입니다.

- **`custom_generate`** (`str` 또는 `Callable`, *선택*):

    다음 중 하나입니다.

    - `str`(Hugging Face 허브 저장소 이름): 표준 `generate` 메서드 대신 해당 저장소의 `custom_generate/generate.py`에
        정의된 사용자 정의 `generate` 함수를 실행합니다. 저장소가 생성 로직을 완전히 대체하며 반환 타입이 다를 수 있습니다.
    - `str`(로컬 저장소 경로): 위와 같지만 로컬 경로를 사용합니다. 로컬 `custom_generate/generate.py`가 실행되므로 로컬
        디렉터리에도 `trust_remote_code=True`가 필요합니다.
    - `Callable`: `generate`가 일반적인 입력 준비 단계를 수행한 뒤, 제공한 콜러블을 호출해 디코딩 루프를 실행합니다.
        자세한 내용은 [문서](../generation_strategies.md#custom-generation-methods)를 참고하세요.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    `generation_config`의 임시 매개변수화 및/또는 모델의 `forward` 함수로 전달되는 추가 모델별 kwargs입니다. 모델이 인코더-디코더 모델이면 인코더 전용 kwargs에는 접두사를 붙이지 않아야 하고, 디코더 전용 kwargs에는 *decoder_* 접두사를 붙여야 합니다.

**반환값:** [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 또는 `torch.LongTensor`

[`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput)(`return_dict_in_generate=True`이거나 `config.return_dict_in_generate=True`인 경우) 또는 `torch.LongTensor`.

모델이 인코더-디코더 모델이 *아니면*(`model.config.is_encoder_decoder=False`) 가능한 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 유형은 다음과 같습니다.

- [`GenerateDecoderOnlyOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.generation.GenerateDecoderOnlyOutput),
- [`GenerateBeamDecoderOnlyOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.generation.GenerateBeamDecoderOnlyOutput)

모델이 인코더-디코더 모델이면(`model.config.is_encoder_decoder=True`) 가능한 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput) 유형은 다음과 같습니다.

- [`GenerateEncoderDecoderOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.generation.GenerateEncoderDecoderOutput),
- [`GenerateBeamEncoderDecoderOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/generation_utils#transformers.generation.GenerateBeamEncoderDecoderOutput)

#### `compute_transition_scores` {#transformers.GenerationMixin.compute_transition_scores}

```python
compute_transition_scores(
    sequences: torch.Tensor,
    scores: tuple[torch.Tensor],
    beam_indices: torch.Tensor | None = None,
    normalize_logits: bool = False,
) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/utils.py#L1769)

생성 점수(그리고 빔 서치를 사용한 경우 빔 인덱스)가 주어지면 시퀀스의 전이 점수를 계산합니다. 생성할 때 선택된 토큰의 점수를 빠르게 얻을 수 있는 편리한 메서드입니다.

**매개변수:**

- **`sequences`** (`torch.LongTensor`):

    생성된 시퀀스입니다. 두 번째 차원(sequence_length)은 `max_length`와 같거나, `eos_token_id` 때문에 모든 배치가 일찍 끝난 경우 더 짧습니다.

- **`scores`** (`tuple(torch.Tensor)`):

    각 생성 스텝에서 각 어휘 토큰의 전이 점수입니다. 빔 전이 점수는 이 빔에서 이전에 생성된 토큰의 로그 소프트맥스를 조건으로 하는 토큰의 로그 확률로 구성됩니다. 최대 `max_new_tokens`개의 요소(생성된 토큰마다 요소 하나)가 있는 `torch.Tensor`의 튜플이며, 각 텐서의 형상은 `(batch_size*num_beams, config.vocab_size)`입니다.

- **`beam_indices`** (`torch.LongTensor`, *선택*):

    각 생성 스텝에서 생성된 토큰 id의 빔 인덱스입니다. 형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.LongTensor`입니다. 생성할 때 `num_beams>1`인 경우에만 필요합니다.

- **`normalize_logits`** (`bool`, *선택*, 기본값 `False`):

    로짓을 정규화할지 여부입니다(레거시 이유로 정규화되어 있지 않을 수 있음).

**반환값:** `torch.Tensor`

전이 점수(로짓)를 담은, 형상이 `(batch_size*num_return_sequences, sequence_length)`인 `torch.Tensor`

**예제:**

```python
>>> from transformers import GPT2Tokenizer, AutoModelForCausalLM
>>> import numpy as np

>>> tokenizer = GPT2Tokenizer.from_pretrained("gpt2")
>>> model = AutoModelForCausalLM.from_pretrained("openai-community/gpt2")
>>> tokenizer.pad_token_id = tokenizer.eos_token_id
>>> inputs = tokenizer(["Today is"], return_tensors="pt")

>>> # Example 1: Print the scores for each token generated with Greedy Search
>>> outputs = model.generate(**inputs, max_new_tokens=5, return_dict_in_generate=True, output_scores=True)
>>> transition_scores = model.compute_transition_scores(
...     outputs.sequences, outputs.scores, normalize_logits=True
... )
>>> # input_length is the length of the input prompt for decoder-only models, like the GPT family, and 1 for
>>> # encoder-decoder models, like BART or T5.
>>> input_length = 1 if model.config.is_encoder_decoder else inputs.input_ids.shape[1]
>>> generated_tokens = outputs.sequences[:, input_length:]
>>> for tok, score in zip(generated_tokens[0], transition_scores[0]):
...     # | token | token string | log probability | probability
...     print(f"| {tok:5d} | {tokenizer.decode(tok):8s} | {score.numpy():.3f} | {np.exp(score.numpy()):.2%}")
|   262 |  the     | -1.414 | 24.33%
|  1110 |  day     | -2.609 | 7.36%
|   618 |  when    | -2.010 | 13.40%
|   356 |  we      | -1.859 | 15.58%
|   460 |  can     | -2.508 | 8.14%

>>> # Example 2: Reconstruct the sequence scores from Beam Search
>>> outputs = model.generate(
...     **inputs,
...     max_new_tokens=5,
...     num_beams=4,
...     num_return_sequences=4,
...     return_dict_in_generate=True,
...     output_scores=True,
... )
>>> transition_scores = model.compute_transition_scores(
...     outputs.sequences, outputs.scores, outputs.beam_indices, normalize_logits=False
... )
>>> # If you sum the generated tokens' scores and apply the length penalty, you'll get the sequence scores.
>>> # Tip 1: recomputing the scores is only guaranteed to match with `normalize_logits=False`. Depending on the
>>> # use case, you might want to recompute it with `normalize_logits=True`.
>>> # Tip 2: the output length does NOT include the input length
>>> output_length = np.sum(transition_scores.numpy() < 0, axis=1)
>>> length_penalty = model.generation_config.length_penalty
>>> reconstructed_scores = transition_scores.sum(axis=1) / (output_length**length_penalty)
>>> print(np.allclose(outputs.sequences_scores, reconstructed_scores))
True
```


## ContinuousMixin


### `transformers.generation.ContinuousMixin` {#transformers.generation.ContinuousMixin}

```python
class transformers.generation.ContinuousMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1416)

모델에 연속 배치 기능을 추가하는 믹스인 클래스입니다. 연속 배치에는 세 가지 진입점이 있습니다.

- `init_continuous_batching`: 연속 배치의 실제 진입점
- `continuous_batching_context_manager`: `init_continuous_batching`을 감싸는 래퍼
- `generate_batch`: 사실상 `continuous_batching_context_manager`를 감싸는 래퍼

이 순서로 정의되어 있습니다. 세 진입점 중 하나를 변경하면 나머지 두 곳에도 반영해야 합니다.

#### `init_continuous_batching` {#transformers.generation.ContinuousMixin.init_continuous_batching}

```python
init_continuous_batching(
    generation_config: GenerationConfig | None = None,
    continuous_batching_config: ContinuousBatchingConfig | None = None,
    workload_hints: WorkloadHints | None = None,
) -> ContinuousBatchingManager
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1429)

연속 배치 추론을 위한 관리자를 초기화합니다.

**매개변수:**

- **`generation_config`**:

    선택적 생성 설정으로, CompileConfig 객체를 포함할 수 있습니다.

- **`continuous_batching_config`**:

    선택적 연속 배치 설정입니다.

- **`workload_hints`**:

    연속 배치 관리자가 기본값을 더 잘 결정하도록 돕는 선택적 WorkloadHints입니다.

**반환값:** `ContinuousBatchingManager`

요청을 추가하고 결과를 가져올 관리자 인스턴스.

#### `destroy_cached_continuous_batching_manager` {#transformers.generation.ContinuousMixin.destroy_cached_continuous_batching_manager}

```python
destroy_cached_continuous_batching_manager() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1488)

캐시된 연속 배치 관리자를 제거하고 GPU 리소스를 해제합니다.

#### `continuous_batching_context_manager` {#transformers.generation.ContinuousMixin.continuous_batching_context_manager}

```python
continuous_batching_context_manager(
    generation_config: GenerationConfig | None = None,
    block: bool = True,
    timeout: float | None = None,
    continuous_batching_config: ContinuousBatchingConfig | None = None,
    persistent_manager: bool = False,
    warmup: bool = True,
    workload_hints: WorkloadHints | None = None,
) -> Generator[ContinuousBatchingManager]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1497)

연속 배치 관리자를 안전하게 사용하기 위한 컨텍스트 관리자입니다. 인수는 다음을 제외하면 `init_continuous_batching`의 인수와 비슷합니다.

- block: 관리자를 중지할 때 스레드를 차단할지 여부입니다. 기본값은 True입니다.
- timeout: 스레드가 중지될 때까지 기다리는 최대 시간입니다. 기본값은 None입니다(타임아웃 없음).
- warmup: 실행하기 전에 가장 큰 크기로 CUDA 그래프를 미리 캡처할지 여부입니다. 기본값은 True입니다.

#### `generate_batch` {#transformers.generation.ContinuousMixin.generate_batch}

```python
generate_batch(
    inputs: list[list[int]],
    generation_config: GenerationConfig | None = None,
    continuous_batching_config: ContinuousBatchingConfig | None = None,
    record_timestamps: bool = False,
    progress_bar: bool = False,
    persistent_manager: bool = False,
    warmup: bool = True,
    **kwargs,
) -> dict[str, GenerationOutput]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1536)

연속 배치를 사용해 프롬프트 배치에 대한 시퀀스를 생성합니다.

**매개변수:**

- **`inputs`**:

    입력 토큰 시퀀스(프롬프트)의 리스트입니다.

- **`generation_config`**:

    선택적 생성 설정입니다.

- **`continuous_batching_config`**:

    선택적 연속 배치 설정입니다.

- **`record_timestamps`**:

    true로 설정하면 요청에 생성된 토큰마다 타임스탬프가 포함됩니다.

- **`progress_bar`**:

    true로 설정하면 진행률 표시줄을 표시합니다.

- **`persistent_manager`**:

    생성이 끝난 뒤 관리자를 유지할지 여부입니다. 기본값은 False입니다.

- **`warmup`**:

    요청을 처리하기 전에 CUDA 그래프를 미리 캡처할지 여부입니다. 기본값은 True입니다.

**반환값:** `dict[str, GenerationOutput]`

요청 id에서 GenerationOutput 객체로의 딕셔너리


## ContinuousBatchingManager


### `transformers.generation.ContinuousBatchingManager` {#transformers.generation.ContinuousBatchingManager}

```python
class transformers.generation.ContinuousBatchingManager(
    model: ProtoPretrainedModel,
    generation_config: GenerationConfig,
    continuous_batching_config: ContinuousBatchingConfig,
    workload_hints: WorkloadHints | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L724)

생성 요청의 연속 배치를 처리하는 관리자입니다. 생성 요청을 제출하고, 결과를 가져오고, 백그라운드 생성 스레드를 관리하는 사용자 인터페이스를 제공합니다. 이 클래스는 직접 생성하지 말고 다음 진입점(모두 `ContinuousMixin` 믹스인의 메서드) 중 하나를 통해 생성해야 합니다.

- `init_continuous_batching`
- `continuous_batching_context_manager`
- `generate_batch`

#### `switch_to_cb_friendly_attn` {#transformers.generation.ContinuousBatchingManager.switch_to_cb_friendly_attn}

```python
switch_to_cb_friendly_attn(
    model: ProtoPretrainedModel,
    auto_switch_to_flash: bool = True,
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L812)

attn 구현을 CB와 호환되는 것으로 전환합니다. auto_switch_to_flash가 True이고 attn 구현이 SDPA 또는 eager이면, flash가 지원되고 사용 가능한 경우 flash로도 전환합니다.

#### `warmup` {#transformers.generation.ContinuousBatchingManager.warmup}

```python
warmup() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L860)

더미 배치를 실행해 varlen 및 디코드 배치용 CUDA 그래프를 미리 캡처합니다. 배치 프로세서가 아직 초기화되지 않았으면 초기화합니다.

#### `is_running` {#transformers.generation.ContinuousBatchingManager.is_running}

```python
is_running() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L870)

백그라운드 생성 스레드가 시작되었고 아직 살아 있으면 True를 반환합니다.

#### `start` {#transformers.generation.ContinuousBatchingManager.start}

```python
start() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L874)

백그라운드 생성 스레드를 시작합니다.

#### `stop` {#transformers.generation.ContinuousBatchingManager.stop}

```python
stop(
    block: bool = True,
    timeout: float | None = None,
    keep_for_next_session: bool = False,
    hard_stop: bool = False,
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L887)

백그라운드 생성 스레드를 중지합니다. `block` 플래그가 True이면 이 메서드는 스레드가 중지될 때까지 최대 `timeout`초 동안 기다립니다(None이면 타임아웃 없음). `keep_for_next_session` 플래그가 True이면 이후 사용을 위해 관리자를 모델에 캐시합니다. `hard_stop` 플래그가 설정되면 백그라운드 생성 스레드가 즉시 중지되고 대기 중인 요청은 실패 처리됩니다.

#### `join` {#transformers.generation.ContinuousBatchingManager.join}

```python
join(stop_trigger_time: float, timeout: float | None = None) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L945)

백그라운드 스레드가 끝날 때까지 기다립니다. timeout 인수(초)로 대기 시간을 제한할 수 있습니다.

#### `destroy` {#transformers.generation.ContinuousBatchingManager.destroy}

```python
destroy() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L960)

관리자를 종료하고 분산 리소스를 해제합니다. 여러 번 호출해도 안전합니다. 호출한 뒤에는 관리자를 다시 시작할 수 없습니다.

#### `pause` {#transformers.generation.ContinuousBatchingManager.pause}

```python
pause(release_memory: bool = False) -> Generator[int | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L968)

생성 루프를 일시 중지하는 컨텍스트 관리자입니다. 호출한 스레드가 모델을 사용할 수 있게 하며, 보통 모델을 제자리에서 업데이트할 때 사용합니다. 스레드는 루프가 일시 중지된 뒤에만 이 컨텍스트에 들어가며, 나올 때 루프가 재개되고 캐시와 진행 중인 요청은 유지됩니다. 비워지는 것도, 손실되는 요청도 없습니다. 여러 스레드가 동시에 일시 중지를 유지할 수 있으며, 마지막 스레드가 나가면 루프가 재개됩니다. TP가 켜져 있으면 모든 랭크가 이 컨텍스트에 들어가야 하며, 그렇지 않으면 다른 랭크가 영원히 멈춥니다. `release_memory`가 True이면 KV 캐시를 호스트로 오프로드하고 장치 메모리를 해제합니다. 생성 루프가 재개되면 캐시를 다시 장치로 복사합니다(캐시가 다른 주소로 돌아오면 캡처된 그래프를 버리고 다시 캡처함). 호스트 쪽 버퍼는 이후 해제를 위해 유지됩니다. `release_memory`가 True이면 이 스레드가 해제한 바이트 수를, 캐시가 이미 해제되어 있었다면 0을 내놓습니다. `release_memory`가 False이면 None을 내놓습니다.

#### `add_request` {#transformers.generation.ContinuousBatchingManager.add_request}

```python
add_request(
    input_ids: list[int],
    request_id: str | None = None,
    max_new_tokens: int | None = None,
    streaming: bool = False,
    record_timestamps: bool = False,
    eos_token_id: int | list[int] | None = None,
    **logit_processor_kwargs: Any,
) -> str | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L998)

대기열에 새 생성 요청을 추가합니다. 프로세스가 TP 드라이버가 아니면 아무 작업도 하지 않습니다.

**매개변수:**

- **`input_ids`**:

    프롬프트로 사용할 입력 토큰 ID입니다.

- **`request_id`**:

    선택적 사용자 정의 요청 ID입니다(None이면 자동 생성).

- **`max_new_tokens`**:

    생성할 새 토큰의 최대 수입니다.

- **`streaming`**:

    생성되는 대로 토큰을 스트리밍할지 여부입니다.

- **`record_timestamps`**:

    생성된 각 토큰의 타임스탬프를 기록할지 여부입니다.

- **`eos_token_id`**:

    시퀀스 끝 토큰 ID입니다.

- **`logit_processor_kwargs`**:

    로짓 프로세서의 키워드 인수입니다.

**반환값:** `str | None`

프로세스가 TP 드라이버이면 요청 ID, 그렇지 않으면 None.

#### `add_requests` {#transformers.generation.ContinuousBatchingManager.add_requests}

```python
add_requests(
    inputs: list[list[int]],
    max_new_tokens: int | None = None,
    streaming: bool = False,
    record_timestamps: bool = False,
    **logit_processor_kwargs: Any,
) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1056)

`add_request`를 배치로 호출하고 ID를 반환하는 유틸리티 함수입니다. 자세한 내용은 해당 메서드의 문서를 확인하세요.

#### `cancel_request` {#transformers.generation.ContinuousBatchingManager.cancel_request}

```python
cancel_request(request_id: str) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1091)

ID로 요청을 취소합니다. TP 드라이버가 아닌 프로세스에서 호출하면 아무 작업도 하지 않습니다. TP 드라이버 프로세스만 관리자와 상호작용합니다.

#### `get_result` {#transformers.generation.ContinuousBatchingManager.get_result}

```python
get_result(
    request_id: str | None = None,
    timeout: float | None = None,
) -> GenerationOutput | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1100)

출력 대기열에서 결과 하나를 가져옵니다. ID를 제공하면 일치하는 첫 번째 요청을 반환합니다. 타임아웃을 제공하면 타임아웃(초)이 지난 뒤 None을 반환합니다.

#### `request_id_iter` {#transformers.generation.ContinuousBatchingManager.request_id_iter}

```python
request_id_iter(request_id: str) -> Generator[GenerationOutput]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1124)

특정 요청 id와 일치하는 결과를 순회합니다(차단 방식).

다시 대기열에 넣는 방식으로 공유 출력 대기열을 사용합니다. 동시성이 높은 서빙에는 대신 `register_result_handler`를 사용하세요.

#### `register_result_handler` {#transformers.generation.ContinuousBatchingManager.register_result_handler}

```python
register_result_handler(request_id: str, callback: Callable) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/continuous_api.py#L1137)

결과 전달(스트리밍 또는 비스트리밍)을 위한 콜백을 등록합니다.

이 요청의 결과가 생성될 때마다 ``call_soon_threadsafe``를 통해 이벤트 루프에서 콜백을 호출합니다. 스트리밍 요청에서는 토큰마다, 비스트리밍에서는 완료될 때만 호출됩니다. 요청이 끝나면 핸들러는 자동으로 정리됩니다.

**매개변수:**

- **`request_id`** (`str`):

    출력을 받을 요청 ID입니다.

- **`callback`** (`callable`):

    결과마다 ``GenerationOutput``과 함께 호출됩니다.


## 스케줄러


### `transformers.generation.Scheduler` {#transformers.generation.Scheduler}

```python
class transformers.generation.Scheduler(
    cache: PagedAttentionCache,
    safety_margin: float,
    max_requests_per_batch: int,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L23)

연속 배치 프로세서에서 요청을 스케줄링하는 추상 기본 클래스입니다. 스케줄러는 요청이 대기열에 추가될 때부터 처리되도록 스케줄링될 때까지 요청의 수명 주기를 관리합니다. 스케줄러마다 요청의 우선순위를 정하고 배치로 묶는 전략이 다릅니다.

#### `reset` {#transformers.generation.Scheduler.reset}

```python
reset() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L47)

새 생성 루프를 위해 스케줄러 상태를 재설정합니다.

#### `add_waiting_request` {#transformers.generation.Scheduler.add_waiting_request}

```python
add_waiting_request(state: RequestState)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L58)

대기 리스트에 요청을 추가합니다.

#### `schedule_batch` {#transformers.generation.Scheduler.schedule_batch}

```python
schedule_batch(
    token_budget: int,
    cache_budget: int,
) -> tuple[list[FutureRequestState] | None, bool, int, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L64)

사용할 수 있는 토큰 및 캐시 예산을 바탕으로 다음 배치의 요청을 스케줄링합니다. 이 메서드는 예산과 스케줄러의 우선순위 규칙을 고려해 현재 배치에서 처리할 요청을 선택합니다. token_budget은 한 배치에서 처리할 수 있는 최대 토큰 수이고, cache_budget은 한 배치에서 읽을 수 있는 최대 KV 캐시 항목 수입니다. "FutureRequestState" 형태의 스케줄링된 요청 리스트, 배치가 블록 테이블을 사용하는지 나타내는 불리언, 쿼리 토큰의 총수, 읽는 kv 토큰의 최대 수를 반환합니다.

#### `has_pending_requests` {#transformers.generation.Scheduler.has_pending_requests}

```python
has_pending_requests() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L74)

처리할 준비가 된 요청이 있는지 확인합니다.

#### `finish_request` {#transformers.generation.Scheduler.finish_request}

```python
finish_request(request_id: str) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L78)

요청 처리를 완료하고 할당된 캐시 블록을 해제합니다. 이 메서드는 요청의 생성이 끝났거나 오류가 발생했을 때 호출됩니다.

#### `get_active_request_static_outputs` {#transformers.generation.Scheduler.get_active_request_static_outputs}

```python
get_active_request_static_outputs(request_id: str) -> list[int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L85)

활성 요청의 생성된 토큰을 가져옵니다.

#### `set_request_cancellation` {#transformers.generation.Scheduler.set_request_cancellation}

```python
set_request_cancellation(request_id: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L91)

요청을 취소 대상으로 표시합니다.

#### `clear_cancelled_requests` {#transformers.generation.Scheduler.clear_cancelled_requests}

```python
clear_cancelled_requests() -> list[RequestState]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L96)

활성 대기열과 대기 중인 대기열에서 취소된 모든 요청을 제거합니다.

#### `request_is_cancelled` {#transformers.generation.Scheduler.request_is_cancelled}

```python
request_is_cancelled(request_id: str) -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L113)

요청이 취소되었거나 제거되었는지 확인합니다.


## FIFOScheduler


### `transformers.generation.FIFOScheduler` {#transformers.generation.FIFOScheduler}

```python
class transformers.generation.FIFOScheduler(
    cache: PagedAttentionCache,
    safety_margin: float | None,
    max_requests_per_batch: int,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L308)

이 스케줄러는 요청이 도착한 순서대로 처리합니다. 즉 디코딩 요청이 프리필 요청보다 우선합니다.


## PrefillFirstScheduler


### `transformers.generation.PrefillFirstScheduler` {#transformers.generation.PrefillFirstScheduler}

```python
class transformers.generation.PrefillFirstScheduler(
    cache: PagedAttentionCache,
    safety_margin: float | None,
    max_requests_per_batch: int,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/generation/continuous_batching/scheduler.py#L357)

디코딩 요청보다 분할 프리필 요청을 우선하는 스케줄러입니다. 이 스케줄러는 새 디코딩 요청을 처리하기 전에 분할 프리필 요청(부분적으로 처리된 프롬프트의 연속)이 완료되도록 합니다.
