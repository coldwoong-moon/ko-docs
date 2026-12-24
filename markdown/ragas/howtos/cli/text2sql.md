<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/text2sql/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Text-to-SQL 평가 빠른 시작

`text2sql` 템플릿은 SQL 실행 결과를 비교해 text-to-SQL 시스템을 평가합니다.

## 프로젝트 만들기

```sh
ragas quickstart text2sql
cd text2sql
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
text2sql/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── text2sql_agent.py      # Text-to-SQL agent
├── db_utils.py            # Database utilities
├── evals.py               # Evaluation workflow
├── prompt.txt             # Base prompt template
├── prompt_v2.txt          # Improved prompt v2
├── prompt_v3.txt          # Improved prompt v3
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/
    │   └── booksql_sample.csv  # Sample book database queries
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 text-to-SQL 생성을 평가합니다.

- **에이전트**: 자연어를 SQL 쿼리로 변환합니다
- **데이터베이스**: 저자, 제목, 장르가 있는 샘플 도서 데이터베이스입니다
- **테스트 케이스**: 자연어 질문 → 기대 SQL 쿼리
- **지표**: datacompy로 쿼리 결과를 비교하는 실행 정확도입니다

## 코드 이해하기

### 에이전트(`text2sql_agent.py`)

자연어를 SQL로 변환합니다.

```python
from text2sql_agent import Text2SQLAgent

agent = Text2SQLAgent(client=openai_client)
sql = await agent.generate_sql("Find all books by Jane Austen")
```

### 평가(`evals.py`)

실행 결과를 비교합니다.

```python
@discrete_metric(name="execution_accuracy", allowed_values=["correct", "incorrect"])
def execution_accuracy(expected_sql: str, predicted_success: bool, predicted_result):
    # Executes both SQLs and compares results using datacompy
    # Returns "correct" if results match, "incorrect" otherwise
```

## 테스트 데이터

템플릿에는 도서 데이터베이스에 대한 샘플 질문과 기대 SQL 쿼리가 담긴 `evals/datasets/booksql_sample.csv`가 포함되어 있습니다.

## 사용자 지정

### 자신의 데이터베이스 사용하기

자신의 데이터베이스에 연결하도록 `db_utils.py`를 업데이트합니다.

```python
def get_db_connection():
    return sqlite3.connect("your_database.db")
```

### 여러 프롬프트 시도하기

템플릿에는 `prompt.txt`, `prompt_v2.txt`, `prompt_v3.txt`에 세 가지 프롬프트 버전이 포함되어 있습니다. 각각 테스트해 어떤 것이 가장 잘 동작하는지 확인하세요.

## 다음 단계

- [에이전트 평가](agent_evals.md) - AI 에이전트를 평가합니다
- [워크플로 평가](workflow_eval.md) - 복잡한 워크플로를 평가합니다
