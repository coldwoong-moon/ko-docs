<!-- 원문: https://www.sbert.net/docs/package_reference/cross_encoder/modules.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈

`sentence_transformers.cross_encoder.modules`는 CrossEncoder 네트워크를 처음부터 만드는 데 사용할 수 있는 구성 요소를 정의합니다. 자세한 내용은 [사용자 정의 CrossEncoder 모델 만들기](../../cross_encoder/usage/custom_models.md)를 참고하세요.

[Base > 모듈](../base/modules.md)에 있는 `sentence_transformers.base.modules`의 모듈도 참고하세요.

## LogitScore


### `LogitScore` {#sentence_transformers.cross_encoder.modules.LogitScore}

```python
class sentence_transformers.cross_encoder.modules.LogitScore(
    true_token_id: int,
    false_token_id: int | None = None,
    module_input_name: str = 'causal_logits',
)
```

기반 클래스: `Module`

언어 모델의 로짓을 재순위화를 위한 관련성 점수로 변환합니다.

마지막 토큰 위치의 로짓을 추출하고 특정 어휘 토큰 ID를 기준으로 점수를 계산합니다. `true_token_id`만 제공하면 점수는 해당 토큰의 로짓입니다. `false_token_id`도 제공하면 점수는 로그 오즈인 `logit[true_token_id] - logit[false_token_id]`입니다.

이 모듈은 인과 언어 모델(예: Qwen, Llama)을 기반으로 하는 [`CrossEncoder`](model.md#sentence_transformers.cross_encoder.model.CrossEncoder)의 후처리 단계로 사용됩니다.

**매개변수**

- **`true_token_id`**: 포지티브/관련 있는 일치를 나타내는 토큰의 어휘 ID입니다(예: `"yes"` 또는 `"1"`).
- **`false_token_id`**: 네거티브/관련 없는 일치를 나타내는 토큰의 어휘 ID입니다(예: `"no"` 또는 `"0"`). `None`이면 점수는 `true_token_id`만의 원시 로짓입니다.
- **`module_input_name`**: 로짓을 읽어 올 특성 딕셔너리의 키입니다. 기본값은 `"causal_logits"`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/modules/logit_score.py#L8-L57)
