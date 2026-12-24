<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/add_new_pipeline | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 새 파이프라인 추가하기

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 서브클래싱하고 메서드 몇 개를 구현해 자신만의 파이프라인을 만드세요. [Hub](https://hf.co)에서 커뮤니티와 코드를 공유하고, 누구나 빠르고 쉽게 사용할 수 있도록 Transformers에 파이프라인을 등록하세요.

이 가이드에서는 Transformers에 새 파이프라인을 추가하는 과정을 안내합니다.

## 설계 선택

최소한으로는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 작업에 적합한 입력만 제공하면 됩니다. 파이프라인을 설계할 때도 여기에서 시작해야 합니다.

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)이 받을 수 있는 입력 유형을 결정하세요. 문자열, 원시 바이트, 딕셔너리 등이 될 수 있습니다. 호환성이 더 좋으므로 가능하면 입력을 순수 Python으로 유지하세요. 다음으로 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)이 반환할 출력을 결정하세요. 이번에도 다루기 쉬우므로 출력을 Python으로 유지하는 것이 가장 간단하고 좋은 선택입니다.

입력과 출력을 단순하게, 이상적으로는 JSON으로 직렬화할 수 있게 유지하면 사용자가 새로운 객체 유형을 배우지 않고도 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 더 쉽게 실행할 수 있습니다. 더욱 쉽게 사용할 수 있도록 여러 입력 유형을 지원하는 것도 일반적입니다. 예를 들어 오디오 파일을 파일 이름, URL 또는 원시 바이트로 받을 수 있게 하면 사용자가 오디오 데이터를 제공하는 방식이 더 유연해집니다.

## 파이프라인 만들기

입력과 출력을 결정했으면 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) 구현을 시작할 수 있습니다. 파이프라인은 기본 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) 클래스를 상속하고 4개의 메서드를 포함해야 합니다.

```py
from transformers import Pipeline

class MyPipeline(Pipeline):
    def _sanitize_parameters(self, **kwargs):

    def preprocess(self, inputs, args=2):

    def _forward(self, model_inputs):

    def postprocess(self, model_outputs):
```

1. `preprocess`는 입력을 받아 모델에 적합한 입력 형식으로 변환합니다.

```py
def preprocess(self, inputs, maybe_arg=2):
    model_input = Tensor(inputs["input_ids"])
    return {"model_input": model_input}
```

2. `_forward`는 직접 호출하면 안 됩니다. 예상되는 디바이스에서 모든 것이 올바르게 동작하도록 보호 장치가 포함되어 있으므로 `forward`를 사용하는 것이 좋습니다. 모델과 관련된 것은 모두 `_forward`에, 그 밖의 것은 모두 `preprocess`나 `postprocess`에 넣어야 합니다.

```py
def _forward(self, model_inputs):
    outputs = self.model(**model_inputs)
    return outputs
```

3. `postprocess`는 `_forward`의 모델 출력에서 최종 출력을 생성합니다.

```py
def postprocess(self, model_outputs, top_k=5):
    best_class = model_outputs["logits"].softmax(-1)
    return best_class
```

4. `_sanitize_parameters`는 사용자가 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 추가 매개변수를 전달할 수 있게 합니다. 초기화할 때나 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 호출할 때 전달할 수 있습니다. `_sanitize_parameters`는 `preprocess`, `_forward`, `postprocess`에 직접 전달되는 추가 키워드 인수의 딕셔너리 3개를 반환합니다. 사용자가 추가 매개변수로 파이프라인을 호출하지 않았다면 아무것도 추가하지 마세요. 그러면 기본 인수가 함수 정의에 유지되며, 이 방식이 항상 더 자연스럽습니다.

예를 들어 가장 가능성이 높은 상위 5개 클래스를 반환하도록 `postprocess`에 `top_k` 매개변수를 추가하세요. 그다음 `_sanitize_parameters`에서 사용자가 `top_k`를 전달했는지 확인하고 `postprocess_kwargs`에 추가하세요.

```py
def _sanitize_parameters(self, **kwargs):
    preprocess_kwargs = {}
    if "maybe_arg" in kwargs:
        preprocess_kwargs["maybe_arg"] = kwargs["maybe_arg"]

    postprocess_kwargs = {}
    if "top_k" in kwargs:
        postprocess_kwargs["top_k"] = kwargs["top_k"]
    return preprocess_kwargs, {}, postprocess_kwargs
```

이제 사용자가 원하면 파이프라인이 가장 가능성이 높은 상위 레이블을 반환할 수 있습니다.

```py
from transformers import pipeline

pipeline = pipeline("my-task")
# returns 3 most likely labels
pipeline("This is the best meal I've ever had", top_k=3)
# returns 5 most likely labels by default
pipeline("This is the best meal I've ever had")
```

## 파이프라인 등록하기

파이프라인이 지원하는 새 작업을 `PIPELINE_REGISTRY`에 등록하세요. 레지스트리는 다음을 정의합니다.

- `pt_model`로 지정하는, 지원되는 Pytorch 모델 클래스
- `default`로 지정하는 기본 모델. 모델이 예상대로 동작하는 특정 리비전(브랜치 또는 커밋 해시)이어야 합니다
- `type`으로 지정하는 예상 입력

```py
from transformers.pipelines import PIPELINE_REGISTRY
from transformers import AutoModelForSequenceClassification

PIPELINE_REGISTRY.register_pipeline(
    "new-task",
    pipeline_class=MyPipeline,
    pt_model=AutoModelForSequenceClassification,
    default={"pt": ("user/awesome-model", "branch-name")},
    type="text",
)
```

## 파이프라인 공유하기

[Hub](https://hf.co)에서 커뮤니티와 파이프라인을 공유하거나 Transformers에 직접 추가할 수 있습니다.

Transformers 팀의 리뷰가 필요하지 않으므로 파이프라인 코드를 Hub에 업로드하는 것이 더 빠릅니다. Transformers에 파이프라인을 추가하는 것은 리뷰가 필요하고 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)이 동작하는지 확인하는 테스트를 추가해야 하므로 더 느릴 수 있습니다.

### Hub에 업로드하기

Python 파일로 파이프라인 코드를 Hub에 추가하세요.

예를 들어 문장 쌍 분류를 위한 사용자 지정 파이프라인은 아래 코드와 같은 모습일 수 있습니다.

```py
import numpy as np
from transformers import Pipeline

def softmax(outputs):
    maxes = np.max(outputs, axis=-1, keepdims=True)
    shifted_exp = np.exp(outputs - maxes)
    return shifted_exp / shifted_exp.sum(axis=-1, keepdims=True)

class PairClassificationPipeline(Pipeline):
    def _sanitize_parameters(self, **kwargs):
        preprocess_kwargs = {}
        if "second_text" in kwargs:
            preprocess_kwargs["second_text"] = kwargs["second_text"]
        return preprocess_kwargs, {}, {}

    def preprocess(self, text, second_text=None):
        return self.tokenizer(text, text_pair=second_text, return_tensors="pt")

    def _forward(self, model_inputs):
        return self.model(**model_inputs)

    def postprocess(self, model_outputs):
        logits = model_outputs.logits[0].numpy()
        probabilities = softmax(logits)

        best_class = np.argmax(probabilities)
        label = self.model.config.id2label[best_class]
        score = probabilities[best_class].item()
        logits = logits.tolist()
        return {"label": label, "score": score, "logits": logits}
```

코드를 `pair_classification.py`라는 파일에 저장하고, 아래와 같이 임포트하고 등록하세요.

```py
from pair_classification import PairClassificationPipeline
from transformers.pipelines import PIPELINE_REGISTRY
from transformers import AutoModelForSequenceClassification

PIPELINE_REGISTRY.register_pipeline(
    "pair-classification",
    pipeline_class=PairClassificationPipeline,
    pt_model=AutoModelForSequenceClassification,
)
```

[register_pipeline](https://github.com/huggingface/transformers/blob/9feae5fb0164e89d4998e5776897c16f7330d3df/src/transformers/pipelines/base.py#L1387) 함수는 파이프라인 세부 정보(작업 유형, 파이프라인 클래스, 지원되는 백엔드)를 모델의 `config.json` 파일에 등록합니다.

```json
  "custom_pipelines": {
    "pair-classification": {
      "impl": "pair_classification.PairClassificationPipeline",
      "pt": [
        "AutoModelForSequenceClassification"
      ],
    }
  },
```

[`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline.push_to_hub)를 호출해 파이프라인을 Hub에 푸시하세요. 코드가 담긴 Python 파일이 Hub에 복사되고, 파이프라인의 모델과 토크나이저도 저장되어 Hub에 푸시됩니다. 이제 자신의 네임스페이스 아래 Hub에서 파이프라인을 사용할 수 있습니다.

```py
from transformers import pipeline

pipeline = pipeline(task="pair-classification", model="sgugger/finetuned-bert-mrpc")
pipeline.push_to_hub("pair-classification-pipeline")
```

파이프라인을 사용하려면 불러올 때 `trust_remote_code=True`를 추가하세요.

```py
from transformers import pipeline

pipeline = pipeline(task="pair-classification", trust_remote_code=True)
```

### Transformers에 추가하기

Transformers에 사용자 지정 파이프라인을 추가하려면 모든 것이 예상대로 동작하는지 확인하는 테스트를 추가하고 Transformers 팀에 리뷰를 요청해야 합니다.

파이프라인 코드를 [pipelines](https://github.com/huggingface/transformers/tree/main/src/transformers/pipelines) 서브모듈에 새 모듈로 추가하고, [pipelines/__init__.py](https://github.com/huggingface/transformers/blob/main/src/transformers/pipelines/__init__.py)에 정의된 작업 목록에 추가하세요.

다음으로 [transformers/tests/pipelines](https://github.com/huggingface/transformers/tree/main/tests/pipelines)에 파이프라인의 새 테스트를 추가하세요. 파이프라인을 테스트하는 방법은 다른 테스트를 예제로 살펴볼 수 있습니다.

[run_pipeline_test](https://github.com/huggingface/transformers/blob/db70426854fe7850f2c5834d633aff637f14772e/tests/pipelines/test_pipelines_text_classification.py#L186) 함수는 매우 일반적이어야 하며 [model_mapping](https://github.com/huggingface/transformers/blob/db70426854fe7850f2c5834d633aff637f14772e/tests/pipelines/test_pipelines_text_classification.py#L48)에 정의된 모델에서 실행되어야 합니다. 이는 새 모델과의 향후 호환성을 테스트하는 데 중요합니다.

[run_pipeline_test](https://github.com/huggingface/transformers/blob/db70426854fe7850f2c5834d633aff637f14772e/tests/pipelines/test_pipelines_text_classification.py#L186) 함수 전체에서 `ANY`가 사용되는 것도 볼 수 있습니다. 모델이 무작위이므로 실제 값을 확인할 수 없습니다. `ANY`를 사용하면 테스트가 대신 파이프라인 출력의 타입과 일치하는지 확인할 수 있습니다.

마지막으로 다음 4개의 테스트도 구현해야 합니다.

1. [test_small_model_pt](https://github.com/huggingface/transformers/blob/db70426854fe7850f2c5834d633aff637f14772e/tests/pipelines/test_pipelines_text_classification.py#L59): 이런 파이프라인에 작은 모델을 사용해 올바른 출력을 반환하는지 확인합니다. 결과가 말이 될 필요는 없습니다. 각 파이프라인은 같은 결과를 반환해야 합니다.
1. [test_large_model_pt](https://github.com/huggingface/transformers/blob/db70426854fe7850f2c5834d633aff637f14772e/tests/pipelines/test_pipelines_zero_shot_image_classification.py#L187): 이런 파이프라인에 현실적인 모델을 사용해 의미 있는 결과를 반환하는지 확인합니다. 이 테스트는 느리므로 느린 테스트로 표시해야 합니다.
