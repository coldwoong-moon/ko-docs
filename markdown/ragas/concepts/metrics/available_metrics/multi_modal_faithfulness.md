<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/multi_modal_faithfulness/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## 멀티모달 충실성(MultiModalFaithfulness)

`MultiModalFaithfulness` 지표는 시각적 컨텍스트와 텍스트 컨텍스트 모두에 대한 생성된 답변의 사실적 일관성을 측정합니다. 답변, 검색된 텍스트 컨텍스트, 시각적 컨텍스트에서 계산합니다. 답변은 (0,1) 범위로 척도화되며, 점수가 높을수록 충실성이 좋습니다.

답변의 모든 주장을 제공된 시각적 컨텍스트나 텍스트 컨텍스트에서 추론할 수 있으면 생성된 답변을 충실하다고 봅니다. 이를 판단하기 위해 응답을 제공된 컨텍스트와 직접 대조해 평가하며, 충실성 점수는 0 또는 1입니다.

### 예제(권장 - 컬렉션 API)

```python
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import MultiModalFaithfulness

# Setup - use a vision-capable model
client = AsyncOpenAI()
llm = llm_factory("gpt-4o", client=client)  # Vision-capable model required

# Create metric instance
metric = MultiModalFaithfulness(llm=llm)

# Evaluate faithfulness
result = await metric.ascore(
    response="The Tesla Model X is an electric SUV.",
    retrieved_contexts=[
        "https://example.com/tesla_image.jpg",  # Image context
        "Tesla manufactures electric vehicles.",  # Text context
    ],
)
print(f"Faithfulness Score: {result.value}")  # 1.0 (faithful) or 0.0 (not faithful)
```

### 예제(레거시 API - 사용 중단됨)

!!! warning "사용 중단됨"
    레거시 API는 사용 중단되었으며 향후 버전에서 제거됩니다. 위에서 보여 준 컬렉션 API로 마이그레이션하세요.

```python
from ragas.dataset_schema import SingleTurnSample
from ragas.metrics import MultiModalFaithfulness

sample = SingleTurnSample(
    user_input="What about the Tesla Model X?",
    response="Cats are cute.",
    retrieved_contexts=["https://example.com/tesla_image.jpg"],
)
scorer = MultiModalFaithfulness()
await scorer.single_turn_ascore(sample)
```

### 계산 방법

!!! example
    **질문**: What about the Tesla Model X?

    **컨텍스트(시각적)**:
    - Tesla Model X의 이미지(https://example.com/tesla_image.jpg)

    **충실성이 높은 답변**: The Tesla Model X is an electric SUV manufactured by Tesla.

    **충실성이 낮은 답변**: Cats are cute.

충실성이 낮은 답변을 사용해 충실성을 어떻게 계산했는지 살펴보겠습니다.

- **1단계:** 생성된 응답을 주어진 컨텍스트와 대조해 평가합니다.
    - 응답: "Cats are cute."

- **2단계:** 응답을 주어진 컨텍스트에서 추론할 수 있는지 확인합니다.
    - 응답: 아니요

- **3단계:** 결과를 사용해 충실성 점수를 결정합니다.

    $$
    \text{Faithfulness} = 0
    $$

이 예에서 응답 "Cats are cute"는 Tesla Model X의 이미지에서 추론할 수 없으므로 충실성 점수는 0입니다.

### 지원되는 컨텍스트 유형

이 지표는 여러 유형의 컨텍스트 입력을 지원합니다.

- **텍스트 컨텍스트**: 일반 텍스트 문자열입니다
- **이미지 URL**: 공용 인터넷의 이미지를 가리키는 HTTP/HTTPS URL입니다
- **Base64 데이터 URI**: 인라인 base64로 인코딩된 이미지입니다
- **로컬 이미지 경로**: 로컬 이미지(jpg, png, gif, webp, bmp)의 파일 경로입니다. 기본적으로 비활성화되어 있으며, 아래를 참고하세요

### 이미지 불러오기와 보안

!!! note "버전 0.4.4에서 변경됨"
    로컬 이미지 경로는 더 이상 기본적으로 불러오지 않으며, 내부 또는 사설 주소의 이미지 URL은 거부됩니다. 이전 버전은 둘 다 불러왔습니다. 컨텍스트에서 둘 중 하나를 사용한다면, 아래에서 보여 주듯이 명시적으로 허용하기 전까지 이미지가 텍스트로 모델에 전달됩니다. 이 변경은 CVE-2026-6587을 수정합니다.

검색된 컨텍스트는 보통 데이터셋에서 오므로, Ragas는 이미지 참조를 신뢰할 수 없는 입력으로 취급합니다.

- **이미지 URL**은 공용 인터넷 주소에서만 다운로드합니다. `localhost`나 사설 또는 링크 로컬 주소(클라우드 메타데이터 엔드포인트 포함)를 가리키거나 그런 주소로 리디렉션되는 URL은 가져오지 않습니다.
- **로컬 이미지 경로**는 로컬 파일 접근을 활성화하고 이미지를 불러올 수 있는 단일 디렉터리를 지정하지 않는 한 읽지 않습니다.

불러오지 않은 이미지는 일반 텍스트로 모델에 전달되고 메시지가 기록되므로, 차단된 이미지는 오류가 아니라 로그에 나타납니다.

이미지가 내부 호스트나 디스크에 있다면 지표를 실행하기 전에 명시적으로 허용하세요.

```python
import ragas.prompt.multi_modal_prompt as image_policy

# Read local images, but only from inside this directory
image_policy.ALLOW_LOCAL_FILE_ACCESS = True
image_policy.ALLOWED_IMAGE_BASE_DIR = "/data/eval_images"

# Allow image URLs on internal or private addresses
image_policy.ALLOW_INTERNAL_TARGETS = True
```

로컬 경로는 `ALLOWED_IMAGE_BASE_DIR`을 기준으로 해석되며, 그 바깥으로 해석되는 경로는 거부됩니다.

!!! warning
    데이터셋의 모든 컨텍스트를 신뢰할 때만 이 설정을 켜세요. 설정을 활성화하면 컨텍스트 문자열이 평가를 실행하는 컴퓨터로 하여금 로컬 파일을 읽거나 내부 서비스를 호출하고 그 결과를 LLM 공급자에게 보내게 만들 수 있습니다.

### 요구 사항

- 비전 기능이 있는 LLM이 필요합니다(예: `gpt-4o`, `gpt-4-vision-preview`, `claude-3-opus`, `gemini-pro-vision`)
- 컬렉션 API에서는 `llm_factory`를 사용해 LLM 인스턴스를 만드세요
