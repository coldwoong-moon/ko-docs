<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/workflow_eval/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 워크플로 평가 빠른 시작

`workflow_eval` 템플릿은 이메일 분류와 라우팅이 있는 복잡한 LLM 워크플로를 평가합니다.

## 프로젝트 만들기

```sh
ragas quickstart workflow_eval
cd workflow_eval
```

## 의존성 설치하기

```sh
uv sync
```

## API 키 설정하기

```sh
export OPENAI_API_KEY="your-openai-key"
```

## 평가 실행하기

```sh
uv run python evals.py
```

## 프로젝트 구조

```
workflow_eval/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── workflow.py            # Workflow implementation
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/          # Test datasets
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 고객 지원 이메일 분류 워크플로를 평가합니다.

- **워크플로**: 다단계 이메일 처리(분류 → 추출 → 응답)
- **범주**: 버그 보고, 기능 요청, 청구
- **테스트 케이스**: 기대 범주와 추출된 필드가 있는 고객 이메일
- **지표**: 분류 정확도를 확인하는 사용자 지정 이산 지표

## 코드 이해하기

### 워크플로(`workflow.py`)

고객 지원 이메일 워크플로를 구현합니다.

```python
from workflow import default_workflow_client

workflow = default_workflow_client()
result = workflow.process_email("I found a bug in version 2.1.4...")
# Returns: category, extracted fields, response
```

### 평가(`evals.py`)

통과 기준에 따라 워크플로 정확도를 테스트합니다.

```python
def load_dataset():
    dataset_dict = [
        {
            "email": "Hi, I'm getting error code XYZ-123 when using version 2.1.4...",
            "pass_criteria": "category Bug Report; product_version 2.1.4; error_code XYZ-123",
        },
        # More test cases...
    ]
```

이 지표는 워크플로가 다음을 올바르게 수행하는지 평가합니다.

- 이메일 범주 분류하기
- 관련 필드(버전, 오류 코드, 송장 번호 등) 추출하기
- 적절한 응답 생성하기

## 테스트 케이스

템플릿에는 다양한 시나리오가 포함되어 있습니다.

- **버그 보고**: 버전 번호와 오류 코드 포함
- **기능 요청**: 긴급도와 제품 영역 포함
- **청구 문제**: 송장 번호와 금액 포함

## 사용자 지정

### 자신의 워크플로 추가하기

예제 워크플로를 자신의 워크플로로 바꿉니다.

```python
from your_workflow import YourWorkflow

workflow = YourWorkflow()


@experiment()
async def run_experiment(row):
    result = await workflow.process(row["input"])
    # Evaluate result...
```

## 다음 단계

- [에이전트 평가](agent_evals.md) - AI 에이전트를 평가합니다
- [LlamaIndex 에이전트 평가](llamaIndex_agent_evals.md) - LlamaIndex 워크플로를 평가합니다
