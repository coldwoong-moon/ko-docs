<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/text2sql/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Text to SQL 에이전트를 평가하는 방법

이 안내서에서는 Ragas를 사용해 text-to-SQL 시스템을 체계적으로 평가하고 개선하는 방법을 알아봅니다.

달성할 내용은 다음과 같습니다.

- 평가할 기준선 text-to-SQL 시스템 설정하기
- 평가 지표를 만드는 방법 배우기
- SQL 에이전트를 위한 재사용 가능한 평가 파이프라인 만들기
- 오류 분석을 바탕으로 개선 사항 구현하기

## 환경 설정하기

애플리케이션을 만드는 대신 평가 과정을 이해하는 데 집중할 수 있도록, 설치해서 실행할 수 있는 간단한 모듈을 만들어 두었습니다.

```bash
uv pip install "ragas-examples[text2sql]"
```

## 빠른 에이전트 테스트

text-to-SQL 에이전트를 테스트해 자연어를 SQL로 변환하는 모습을 확인합니다.

```python
import os
import asyncio
from openai import AsyncOpenAI
from ragas_examples.text2sql.text2sql_agent import Text2SQLAgent

# Set your OpenAI API key
os.environ["OPENAI_API_KEY"] = "your-api-key-here"

# Create agent
openai_client = AsyncOpenAI(api_key=os.environ["OPENAI_API_KEY"])
agent = Text2SQLAgent(client=openai_client, model_name="gpt-5-mini")

# Test with a sample query
test_query = "How much open credit does customer Andrew Bennett?"
result = asyncio.run(agent.query(test_query))

print(f"Natural Query: {result['query']}")
print(f"Generated SQL: {result['sql']}")
```

??? note "출력"
    ```python
    Natural Query: How much open credit does customer Andrew Bennett?
    Generated SQL: select sum(open_balance) from ( select distinct transaction_id, open_balance from master_txn_table where customers = "Andrew Bennett" )
    ```

이 명령은 자연어 쿼리에서 SQL을 생성합니다. 이제 체계적인 평가 과정을 만들어 보겠습니다.

### BookSQL 다운로드하기

에이전트나 데이터베이스 유틸리티를 실행하기 전에 Hugging Face에서 접근 제한이 있는 BookSQL 데이터셋을 다운로드하세요.

```bash
huggingface-cli login
uv run python -m ragas_examples.text2sql.data_utils --download-data
```

인증 오류가 발생하면 먼저 데이터셋 페이지를 방문해 약관에 동의하세요: [Hugging Face의 BookSQL](https://huggingface.co/datasets/Exploration-Lab/BookSQL)

!!! note "전체 코드"
    에이전트와 평가 파이프라인의 전체 코드는 [여기](https://github.com/vibrantlabsai/ragas/tree/main/examples/ragas_examples/text2sql)에서 볼 수 있습니다.

## 데이터셋 준비하기

BookSQL 데이터셋에서 예시 99개(쉬움, 중간, 어려움 쿼리 각 33개)로 균형 잡힌 샘플 데이터셋을 준비해 두었습니다. 바로 평가를 시작하거나, 다음 섹션을 따라 자신의 데이터셋을 만들 수 있습니다.

**샘플 데이터셋을 다운로드하고 살펴보기:**

```bash
# Download the sample CSV from GitHub
curl -o booksql_sample.csv https://raw.githubusercontent.com/vibrantlabsai/ragas/main/examples/ragas_examples/text2sql/datasets/booksql_sample.csv
# View the first few rows to understand the structure
head -5 booksql_sample.csv
```

| Query                                                        | SQL                                                                                                                                                                                                                                    | Levels | split |
|--------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------|-------|
| What is the balance due from Richard Aguirre?                | select sum(open_balance) from ( select distinct transaction_id, open_balance from master_txn_table where customers = "Richard Aguirre" )                                                                                               | medium | train |
| What is the balance due from Sarah Oconnor?                  | select sum(open_balance) from ( select distinct transaction_id, open_balance from master_txn_table where customers = "Sarah Oconnor" )                                                                                                 | medium | train |
| What is my average invoice from Jeffrey Moore?               | select avg(amount) from (select distinct transaction_id, amount from master_txn_table where customers = "Jeffrey Moore" and transaction_type = 'invoice')                                                                              | hard   | train |
| How much open credit does customer Andrew Bennett?           | select sum(open_balance) from ( select distinct transaction_id, open_balance from master_txn_table where customers = "Andrew Bennett" )                                                                                                | easy   | train |

??? info "📋 선택 사항: 샘플 데이터셋을 준비한 방법"

    데이터셋을 다운로드하고 살펴보기

    이 안내서에서는 [BookSQL 데이터셋](https://huggingface.co/datasets/Exploration-Lab/BookSQL)을 사용합니다. 자신의 데이터셋이 있다면 이 섹션을 건너뛰세요.

    **데이터셋 다운로드하기:**

    ```bash
    export HF_TOKEN=your-huggingface-token
    uv run python -m ragas_examples.text2sql.data_utils --download-data
    ```

    **참고:** BookSQL은 접근이 제한되어 있습니다. 인증 오류가 발생하면 [데이터셋 페이지](https://huggingface.co/datasets/Exploration-Lab/BookSQL)를 방문해 약관에 동의하고 `huggingface-cli login`을 실행하세요.

    **데이터셋 구조 살펴보기:**

    ```bash
    # Check the database schema
    sqlite3 BookSQL-files/BookSQL/accounting.sqlite ".schema" | head -20
    ```

    **기대되는 스키마 출력:**

    ```sql
    CREATE TABLE master_txn_table(
                        id INTEGER ,
                        businessID INTEGER NOT NULL ,
                        Transaction_ID INTEGER NOT NULL,
                        Transaction_DATE DATE NOT NULL,
                        Transaction_TYPE TEXT NOT NULL,
                        Amount DOUBLE NOT NULL,
                        CreatedDATE DATE NOT NULL,
                        CreatedUSER TEXT NOT NULL,
                        Account TEXT NOT NULL,
                        AR_paid TEXT,
                        AP_paid TEXT,
                        Due_DATE DATE,
                        Open_balance DOUBLE,
                        Customers TEXT,
                        Vendor TEXT,
                        Product_Service TEXT,
                        Quantity INTEGER,
                        Rate DOUBLE,
                        Credit DOUBLE,
    ```

    데이터셋에는 다음이 들어 있습니다.

    - **데이터베이스**: 회계 데이터(송장, 고객 등)가 담긴 SQLite 파일
    - **질문**: 영어로 된 자연어 쿼리
    - **SQL**: 대응하는 SQL 쿼리
    - **난이도**: 쉬움, 중간, 어려움 범주

    균형 잡힌 평가 부분 집합을 만듭니다.

    ```bash
    uv run python -m ragas_examples.text2sql.data_utils --create-sample --samples 33 --validate --require-data
    ```

    실제 데이터를 반환하는 검증된 쿼리로 균형 잡힌 CSV가 만들어집니다.

    **기대되는 출력:**

    ```
    📖 Loading data from BookSQL-files/BookSQL/train.json...
    📊 Loaded 70828 total records
    🚂 Found 70828 train records
    🔍 Removed 35189 duplicate records (same Query + SQL)
    📊 35639 unique records remaining
    📈 Difficulty distribution (after deduplication):
       • medium: 20576 records
       • hard: 11901 records
       • easy: 3162 records
    ✅ Added 33 validated 'easy' records
    ✅ Added 33 validated 'medium' records
    ✅ Added 33 validated 'hard' records
    💾 Saved 99 records to datasets/booksql_sample.csv
    📋 Final distribution:
       • medium: 33 records
       • hard: 33 records
       • easy: 33 records
    ```

    난이도별로 균형 잡힌 예시 99개가 담긴 `datasets/booksql_sample.csv`가 만들어집니다.


BookSQL은 CC BY-NC-SA(비상업적 용도만)로 공개되어 있습니다. 아래의 세부 정보와 인용을 참고하세요.

??? "📋 라이선스 및 인용 세부 정보"

    !!! warning "라이선스와 사용"
        BookSQL 데이터셋은 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 라이선스로 공개되어 있습니다. 비상업적 연구에만 사용할 수 있습니다. 상업적 사용은 허용되지 않습니다.

    - **데이터셋**: [Hugging Face의 `Exploration-Lab/BookSQL`](https://huggingface.co/datasets/Exploration-Lab/BookSQL) · [GitHub 저장소](https://github.com/Exploration-Lab/BookSQL)
    - **논문**: ACL Anthology, [BookSQL: A Large Scale Text-to-SQL Dataset for Accounting Domain](https://aclanthology.org/2024.naacl-long.28/)

    연구에 BookSQL을 사용한다면 다음 논문을 인용해 주세요.

    ```bibtex
    @inproceedings{kumar-etal-2024-booksql,
        title = {BookSQL: A Large Scale Text-to-SQL Dataset for Accounting Domain},
        author = {Kumar, Rahul and Raja, Amar and Harsola, Shrutendra and Subrahmaniam, Vignesh and Modi, Ashutosh},
        booktitle = {Proceedings of the 2024 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies (Volume 1: Long Papers)},
        month = {June},
        year = {2024},
        address = {Mexico City, Mexico},
        publisher = {Association for Computational Linguistics},
    }
    ```

자신의 평가 데이터셋을 만드는 방법에 대한 조언은 [데이터셋 - 핵심 개념](../../concepts/datasets.md)을 참고하세요.

## text-to-SQL 시스템 설정하기

### 프롬프트 만들기

**데이터베이스 스키마 추출하기:**

```bash
uv run python -m ragas_examples.text2sql.db_utils --schema
```

??? "📋 기대되는 스키마 출력"

    ```
    === Database Schema ===
                 name  type                                     sql
    chart_of_accounts table CREATE TABLE chart_of_accounts(
                             id INTEGER ,
                             businessID INTEGER NOT NULL,
                             Account_name TEXT NOT NULL,
                             Account_type TEXT NOT NULL,
                             PRIMARY KEY(id,businessID,Account_name)
                             )
            customers table CREATE TABLE customers(
                             id INTEGER ,
                             businessID INTEGER NOT NULL,
                             customer_name TEXT NOT NULL,
                             customer_full_name TEXT ,
                             ... (continues for all columns)
                             PRIMARY KEY(id,businessID,Customer_name)
                             )
    ... (continues for all 7 tables with complete DDL)
    ```

**프롬프트 내용 작성하기:**

프롬프트는 다음 템플릿 구조를 따릅니다.

```text
You are a SQL query generator for a business accounting database. Convert natural language queries to SQL queries.

DATABASE CONTEXT:
This is an accounting database (accounting.sqlite) containing business transaction and entity data.

TABLES AND THEIR PURPOSE:

- master_txn_table: Main transaction records for all business transactions
- chart_of_accounts: Account names and their types for all businesses  
- products_service: Products/services and their types used by businesses
- customers: Customer records with billing/shipping details
- vendors: Vendor records with billing address details
- payment_method: Payment methods used by businesses
- employees: Employee details including name, ID, hire date

DATABASE SCHEMA (DDL):

[Complete DDL statements for all tables]

INSTRUCTIONS:
Convert the user's natural language query into a valid SQL SELECT query. Return only the SQL query, no explanations or formatting.
```

## 평가 지표 정의하기

text-to-SQL 시스템에는 결과의 정확도를 평가하는 지표가 필요합니다. 생성된 SQL이 올바른 데이터를 반환하는지 검증하기 위해 실행 정확도를 주요 지표로 사용합니다.

**실행 정확도 지표**: [datacompy](https://github.com/capitalone/datacompy)를 사용해 기대 SQL 쿼리와 예측 SQL 쿼리의 실제 결과를 비교합니다. 두 쿼리가 같은 데이터를 반환하는지 검증하며, 이는 정확성에 대한 궁극적인 시험입니다.

평가 시스템은 결과를 다음과 같이 분류합니다.

- `"correct"`: 쿼리가 성공하고 기대 결과와 일치합니다
- `"incorrect"`: 쿼리가 성공하지 못하거나, 성공했지만 잘못된 결과를 반환합니다


### 지표 함수 설정하기

[Ragas 이산 지표](../../concepts/metrics/overview/index.md)를 사용해 평가 지표를 만듭니다.

```python
# File: examples/ragas_examples/text2sql/evals.py
from ragas.metrics.discrete import discrete_metric
from ragas.metrics.result import MetricResult
from ragas_examples.text2sql.db_utils import execute_sql


@discrete_metric(name="execution_accuracy", allowed_values=["correct", "incorrect"])
def execution_accuracy(expected_sql: str, predicted_success: bool, predicted_result):
    """Compare execution results of predicted vs expected SQL using datacompy."""
    try:
        # Execute expected SQL
        expected_success, expected_result = execute_sql(expected_sql)
        if not expected_success:
            return MetricResult(
                value="incorrect",
                reason=f"Expected SQL failed to execute: {expected_result}",
            )

        # If predicted SQL fails, it's incorrect
        if not predicted_success:
            return MetricResult(
                value="incorrect",
                reason=f"Predicted SQL failed to execute: {predicted_result}",
            )

        # Both queries succeeded - compare DataFrames using datacompy
        if isinstance(expected_result, pd.DataFrame) and isinstance(
            predicted_result, pd.DataFrame
        ):
            # Handle empty DataFrames
            if expected_result.empty and predicted_result.empty:
                return MetricResult(
                    value="correct", reason="Both queries returned empty results"
                )

            if expected_result.empty != predicted_result.empty:
                return MetricResult(
                    value="incorrect",
                    reason=f"Expected returned {len(expected_result)} rows, predicted returned {len(predicted_result)} rows",
                )

            # Use datacompy to compare DataFrames with index-based comparison
            comparison = datacompy.Compare(
                expected_result.reset_index(drop=True),
                predicted_result.reset_index(drop=True),
                on_index=True,  # Compare row-by-row by index position
                abs_tol=1e-10,  # Very small tolerance for floating point comparison
                rel_tol=1e-10,
                df1_name="expected",
                df2_name="predicted",
            )

            if comparison.matches():
                return MetricResult(
                    value="correct",
                    reason=f"DataFrames match exactly ({len(expected_result)} rows, {len(expected_result.columns)} columns)",
                )
            else:
                return MetricResult(
                    value="incorrect",
                    reason="DataFrames do not match - different data returned",
                )

    except Exception as e:
        return MetricResult(
            value="incorrect", reason=f"Execution accuracy evaluation failed: {str(e)}"
        )
```

### 실험 함수

[실험 함수](../../concepts/experimentation.md)는 각 쿼리에 대해 text-to-SQL 에이전트를 실행하고 지표를 계산하는 전체 평가 파이프라인을 조율합니다.

```python
# File: examples/ragas_examples/text2sql/evals.py
from typing import Optional
from openai import AsyncOpenAI
from ragas import experiment
from ragas_examples.text2sql.text2sql_agent import Text2SQLAgent
from ragas_examples.text2sql.db_utils import execute_sql


@experiment()
async def text2sql_experiment(
    row,
    model: str,
    prompt_file: Optional[str],
):
    """Experiment function for text-to-SQL evaluation."""
    # Create text-to-SQL agent
    openai_client = AsyncOpenAI(api_key=os.environ["OPENAI_API_KEY"])
    agent = Text2SQLAgent(
        client=openai_client, model_name=model, prompt_file=prompt_file
    )

    # Generate SQL from natural language query
    result = await agent.query(row["Query"])

    # Execute predicted SQL
    try:
        predicted_success, predicted_result = execute_sql(result["sql"])
    except Exception as e:
        predicted_success, predicted_result = False, f"SQL execution failed: {str(e)}"

    # Score the response using execution accuracy
    accuracy_score = await execution_accuracy.ascore(
        expected_sql=row["SQL"],
        predicted_success=predicted_success,
        predicted_result=predicted_result,
    )

    return {
        "query": row["Query"],
        "expected_sql": row["SQL"],
        "predicted_sql": result["sql"],
        "level": row["Levels"],
        "execution_accuracy": accuracy_score.value,
        "accuracy_reason": accuracy_score.reason,
    }
```

### 데이터셋 로더

실험을 실행하기 위해 평가 데이터셋을 [Ragas Dataset](../../concepts/datasets.md) 객체로 불러옵니다.

```python
# File: examples/ragas_examples/text2sql/evals.py
import pandas as pd
from pathlib import Path
from typing import Optional
from ragas import Dataset


def load_dataset(limit: Optional[int] = None):
    """Load the text-to-SQL dataset from CSV file."""
    dataset_path = Path(__file__).parent / "datasets" / "booksql_sample.csv"

    # Read CSV
    df = pd.read_csv(dataset_path)

    # Limit dataset size if requested
    if limit is not None and limit > 0:
        df = df.head(limit)

    # Create Ragas Dataset
    dataset = Dataset(name="text2sql_booksql", backend="local/csv", root_dir=".")

    for _, row in df.iterrows():
        dataset.append(
            {
                "Query": row["Query"],
                "SQL": row["SQL"],
                "Levels": row["Levels"],
                "split": row["split"],
            }
        )

    return dataset
```

데이터셋 로더에는 개발 워크플로를 위한 `limit` 매개변수가 있습니다. 작은 샘플로 시작해 기본적인 오류를 빨리 잡은 다음 전체 평가로 확장하세요.

## 기준선 평가 실행하기

### 평가 파이프라인을 실행하고 결과 수집하기

```python
import asyncio
from ragas_examples.text2sql.evals import text2sql_experiment, load_dataset


async def run_evaluation():
    """Run text-to-SQL evaluation with direct code approach."""
    # Load dataset
    dataset = load_dataset()
    print(f"Dataset loaded with {len(dataset)} samples")

    # Run the experiment
    results = await text2sql_experiment.arun(
        dataset,
        name="gpt-5-mini-prompt-v1",
        model="gpt-5-mini",
        prompt_file=None,
    )

    # Report results
    print(f"✅ gpt-5-mini-prompt-v1: {len(results)} cases evaluated")

    # Calculate and display accuracy
    accuracy_rate = sum(
        1 for r in results if r["execution_accuracy"] == "correct"
    ) / max(1, len(results))
    print(f"gpt-5-mini-prompt-v1 Execution Accuracy: {accuracy_rate:.2%}")


# Run the evaluation
await run_evaluation()
```

??? "📋 출력(프롬프트 v1)"

    ```text
    Loading dataset...
    Dataset loaded with 99 samples
    Running text-to-SQL evaluation with model: gpt-5-mini
    Using prompt file: prompt.txt
    Running experiment: 100%|██████████████████████| 99/99 [01:06<00:00,  1.49it/s]
    ✅ gpt-5-mini-prompt-v1: 99 cases evaluated
    gpt-5-mini-prompt-v1 Execution Accuracy: 2.02%
    ```

**구성 옵션:**

- `model`: 사용할 OpenAI 모델(기본값: "gpt-5-mini")
- `prompt_file`: 사용자 지정 프롬프트 파일(기본값: 내장 프롬프트를 사용하는 None)
- `limit`: 샘플의 수(기본값: 모든 샘플을 뜻하는 None, 제한하려면 숫자를 지정)
- `name`: 결과 추적을 위한 사용자 지정 실험 이름

### 초기 성능 분석

평가는 분석을 위한 포괄적인 CSV 결과를 생성합니다. 각 행에는 다음이 들어 있습니다.

- `query`: 자연어 입력
- `expected_sql`: 정답 SQL
- `predicted_sql`: 생성된 SQL
- `level`: 난이도(easy/medium/hard)
- `execution_accuracy`: correct/incorrect(결과 비교)
- `accuracy_reason`: 상세한 비교 결과

## 오류와 실패 패턴 분석하기

평가를 실행한 뒤에는 실패 패턴을 분석해 Text2SQL 에이전트가 어디에서 실수하는지 이해할 수 있습니다. 평가 데이터가 어떤 모습인지 전체적으로 파악할 수 있도록, 기준선 평가 결과의 샘플 행 몇 개를 소개합니다.

| Query | Expected SQL | Predicted SQL | Level | Execution Accuracy |
|-------|--------------|---------------|-------|-------------------|
| What is the balance due from Richard Aguirre? | `select sum(open_balance) from ( select distinct transaction_id, open_balance from master_txn_table where customers = "Richard Aguirre" )` | `SELECT customer_name, customer_full_name, Balance FROM customers WHERE customer_name = 'Richard Aguirre' OR customer_full_name = 'Richard Aguirre';` | medium | incorrect |
| How much open credit does customer Natalie Myers? | `select sum(open_balance) from ( select distinct transaction_id, open_balance from master_txn_table where customers = "Natalie Myers" )` | `SELECT Balance FROM customers WHERE customer_name = 'Natalie Myers' OR customer_full_name = 'Natalie Myers';` | easy | incorrect |
| What is my average invoice from Ashley Thompson? | `select avg(amount) from (select distinct transaction_id, amount from master_txn_table where customers = "Ashley Thompson" and transaction_type = 'invoice')` | `SELECT AVG(Amount) FROM master_txn_table WHERE Customers = 'Ashley Thompson' AND Transaction_TYPE = 'Invoice';` | hard | incorrect |
| Show number of transactions with Carol Smith | `select count(distinct transaction_id) from master_txn_table where customers = 'Carol Smith' or vendor = 'Carol Smith'` | `SELECT COUNT(*) AS num_transactions FROM master_txn_table WHERE Customers = 'Carol Smith';` | medium | incorrect |

**이 예시들의 핵심 관찰 사항:**

**실행 정확도: 0%** - 기대한 것과 같은 결과를 반환하는 쿼리가 하나도 없습니다

**흔한 실패 패턴:**

  - 잘못된 테이블 사용(`customers`와 `master_txn_table`)
  - 중복 제거 누락(`count(distinct transaction_id)`와 `COUNT(*)`)
  - 불완전한 필터링 로직(`OR vendor = 'Name'` 조건 누락)
  - 잘못된 열 이름(`Balance`와 `open_balance`)

이는 에이전트가 유효한 SQL을 생성하지만, 비즈니스 로직과 데이터베이스 스키마 관계를 이해하는 데는 상당한 개선이 필요함을 보여 줍니다.

### 오류 분석

실패를 체계적으로 분석하려면 결과 CSV의 각 행을 직접 검토하고 주석을 달아 관찰되는 오류의 유형을 분류하세요. 다음 프롬프트로 AI의 도움을 받아 분류할 수 있습니다.

??? "📋 오류 분석 분류 프롬프트"

    ```text
    You are analyzing why a Text2SQL prediction failed. Given the following information, identify the error codes and provide a brief analysis.

    Available error codes:
    - AGGR_DISTINCT_MISSING: Used COUNT/SUM without DISTINCT or deduplication
    - WRONG_FILTER_COLUMN: Filtered on the wrong column 
    - WRONG_SOURCE_TABLE_OR_COLUMN: Selected metric from the wrong table/column
    - EXTRA_TRANSFORMATION_OR_CONDITION: Added ABS(), extra filters that change results
    - OUTPUT_COLUMN_ALIAS_MISMATCH: Output column names don't match
    - NULL_OR_EMPTY_RESULT: Result is None/empty due to wrong filters or source
    - GENERIC_VALUE_MISMATCH: Aggregation computed but numeric value differs for unclear reasons
    - OTHER: Fallback

    Query: [YOUR_QUERY]
    Expected SQL: [EXPECTED_SQL]
    Predicted SQL: [PREDICTED_SQL]
    Execution Accuracy: [ACCURACY_RESULT]
    Accuracy Reason: [ACCURACY_REASON]

    Respond with:
    - error_codes: array of applicable error codes (1 or more)
    - error_analysis: brief 1-3 sentence explanation of what went wrong
    ```

    이 프롬프트를 복사해 선호하는 LLM에서 사용하면 결과 CSV의 개별 실패를 분석할 수 있습니다.

편의를 위해 GPT 5를 사용해 오류를 자동으로 분류하는 스크립트로 만들어 두었습니다: `uv run python -m ragas_examples.text2sql.analyze_errors --input experiments/your_results.csv`

### 검토 과정

1. 요약에서 **빈도가 높은 오류 코드를 살펴봅니다**
2. 주요 오류 유형마다 **예시 5-10개를 직접 확인합니다**
3. **AI의 분류가** 자신의 이해와 일치하는지 **확인합니다**
4. 스키마에 비추어 **"기대" SQL이 실제로 올바른지 확인합니다**
5. AI가 놓쳤을 수 있는 **패턴을 찾습니다**
6. 영향과 빈도를 바탕으로 **수정의 우선순위를 정합니다**

직접 검증한 뒤에만 이 통찰을 사용해 프롬프트, 퓨샷 예시, 에이전트 아키텍처를 개선해야 합니다.

### 샘플 오류 분석 결과

다음은 첫 번째 개선 이후에도 남아 있는 오류의 유형을 보여 주는, 주석이 달린 결과의 샘플 행입니다.

| 쿼리 | 기대 SQL | 예측 SQL | 오류 분석 | 오류 코드 |
|-------|--------------|---------------|----------------|-------------|
| How much we received from Fuel? | `select sum(credit) from master_txn_table as T1 join chart_of_accounts as T2 on T1.account = T2.account_name where account_type in ('Income', 'Other Income') and instr(account,"Fuel")` | `SELECT SUM(Amount) FROM (SELECT DISTINCT Transaction_ID, Amount FROM master_txn_table WHERE Customers = 'Fuel');` | 예측은 credit 대신 master_txn_table의 Amount를 합산하고 chart_of_accounts와의 조인을 생략했으며, 'Fuel'이 포함된 계정 이름을 필터링하고 Income/Other Income으로 제한하는 대신 Customers='Fuel'을 사용했습니다. | `["WRONG_SOURCE_TABLE_OR_COLUMN", "WRONG_FILTER_COLUMN", "NULL_OR_EMPTY_RESULT"]` |
| What was the most recent invoice for Roberta Shaw? | `select transaction_id from master_txn_table where transaction_type = 'invoice' and customers = "Roberta Shaw" order by transaction_date desc limit 1` | `SELECT Transaction_ID, Transaction_DATE, Amount, Open_balance, CreatedDATE, CreatedUSER, Account, Customers, Product_Service FROM master_txn_table WHERE Transaction_TYPE = 'invoice' AND Customers = 'Roberta Shaw' ORDER BY Transaction_DATE DESC LIMIT 1;` | 예측은 기대대로 Transaction_ID만 선택하지 않고 열 아홉 개를 선택해, 같은 행을 반환했는데도 열/스키마 불일치를 일으켰습니다. | `["OUTPUT_COLUMN_ALIAS_MISMATCH"]` |
| What is my average invoice from Jeremy Strong? | `select avg(amount) from (select distinct transaction_id, amount from master_txn_table where customers = "Jeremy Strong" and transaction_type = 'invoice')` | `SELECT AVG(Amount) FROM (SELECT DISTINCT Transaction_ID, Amount FROM master_txn_table WHERE Transaction_TYPE = 'invoice' AND Vendor = 'Jeremy Strong') AS t;` | 쿼리가 올바른 customers 열 대신 Vendor = 'Jeremy Strong'으로 필터링하므로 일치하는 행이 없었을 가능성이 높습니다. 그래서 AVG(amount)가 NULL을 반환합니다. | `["WRONG_FILTER_COLUMN", "NULL_OR_EMPTY_RESULT"]` |

**결과의 핵심 관찰 사항:**

- **오류 패턴:**
  - **OR 조건 누락**: 누군가"와(with)"의 거래에 대한 쿼리는 `customers`와 `vendor` 열을 모두 확인해야 합니다
  - **잘못된 열 선택**: 재무 쿼리에 `credit` 대신 `Amount`를 사용합니다
  - **출력 스키마 불일치**: 열을 너무 많이 선택하거나 잘못된 열 이름을 선택합니다
  - **조인 누락**: 계정 유형 필터링을 위해 `chart_of_accounts`와 조인하지 않습니다

이 패턴들은 완전한 필터링 로직과 적절한 재무 쿼리 처리에 초점을 맞춘 다음 프롬프트 개선의 근거가 됩니다.

행별 수정이 아니라 일반적인 규칙을 사용해 프롬프트에서 무엇을 바꿀지 결정하세요. 특정 사례의 예시를 추가하는 것은 피하고, 데이터에 과적합되지 않도록 스키마에 근거한 가드레일을 선호하세요.

이 루프를 반복하세요.

- 실행 → 주석 달기 → 검토 → 일반적인 가드레일 결정 → `prompt_vX.txt` 업데이트 → 다시 실행 → 비교 → 반복.
- 개선 사항이 과적합 없이 일반화되도록 가드레일을 간결하고 스키마에 근거하게 유지하세요.
 - 프롬프트에 버전을 붙이고(`prompt_v2.txt`, `prompt_v3.txt`, `prompt_v4.txt`) 버전마다 간단한 변경 이력을 유지하세요.
 - 두 번 연속 반복하는 동안 실행 정확도가 정체되거나 비즈니스 기준치를 충족하면 멈추세요.

## 시스템 개선하기

### 새 프롬프트 버전을 만들고 사용하기

기준선 프롬프트는 그대로 두고 반복 개선을 위한 새 버전을 만듭니다.

간결하고 재사용 가능한 가드레일을 포함하는 `prompt_v2.txt`를 만드세요. 제공된 스키마에 근거하면서도 폭넓게 적용할 수 있을 만큼 일반적으로 유지하세요. 다음은 `prompt_v2.txt`를 만들기 위해 `prompt_v1.txt`에 추가한 섹션의 예입니다.

```text
- Use exact table and column names from the schema; do not invent fields
- Prefer transactional facts from `master_txn_table`; use entity tables for static attributes
- Map parties correctly in filters:
  - Customer-focused → filter on `Customers`
  - Vendor-focused → filter on `Vendor`
- Disambiguate events via `Transaction_TYPE` (e.g., invoices → `Transaction_TYPE = 'invoice'`)
- Avoid double-counting by deduplicating on `Transaction_ID` for counts and aggregates:
  - Counts: `count(distinct Transaction_ID)`
  - Aggregates: compute over a deduplicated subquery on `(Transaction_ID, metric_column)`
- For open credit/balance due per customer, aggregate `Open_balance` from `master_txn_table` filtered by `Customers` with deduplication
- Do not add extra transforms or filters (e.g., `abs()`, `< 0`) unless explicitly asked
- Keep a single `SELECT`; avoid aliases for final column names
```

이 개선된 프롬프트를 `prompt_v2.txt`로 저장합니다.

### 새 프롬프트로 평가 다시 실행하기

```python
import asyncio
from ragas_examples.text2sql.evals import text2sql_experiment, load_dataset


async def run_v2_evaluation():
    """Run evaluation with prompt v2."""
    # Load dataset
    dataset = load_dataset()
    print(f"Dataset loaded with {len(dataset)} samples")

    # Run experiment
    results = await text2sql_experiment.arun(
        dataset,
        name="gpt-5-mini-prompt-v2",
        model="gpt-5-mini",
        prompt_file="prompt_v2.txt",
    )

    # Report results
    print(f"✅ gpt-5-mini-prompt-v2: {len(results)} cases evaluated")

    # Calculate accuracy
    accuracy_rate = sum(
        1 for r in results if r["execution_accuracy"] == "correct"
    ) / max(1, len(results))
    print(f"gpt-5-mini-prompt-v2 Execution Accuracy: {accuracy_rate:.2%}")


await run_v2_evaluation()
```

??? "📋 출력(프롬프트 v2)"

    ```text
    Loading dataset...
    Dataset loaded with 99 samples
    Running text-to-SQL evaluation with model: gpt-5-mini
    Using prompt file: prompt_v2.txt
    Running experiment: 100%|██████████████████████| 99/99 [01:00<00:00,  1.63it/s]
    ✅ gpt-5-mini-prompt-v2: 99 cases evaluated
    gpt-5-mini-prompt-v2 Execution Accuracy: 60.61%
    ```

`prompt_v2`로 실행 정확도가 2.02%에서 60.61%로 개선된 것을 볼 수 있습니다.

`experiments/`에 있는 새 결과 CSV를 검토하고 루프를 다시 이어 가세요.

### 계속 반복하기: 프롬프트 v3 만들기

`prompt_v2.txt`로 크게 개선되었지만, 60% 정확도에는 아직 성장의 여지가 있습니다. 실패를 더 깊이 분석하면 몇 가지 반복되는 패턴이 드러납니다.

1.  **재무 개념에 대한 오해**: 모델은 올바른 `Credit`(수익)이나 `Debit`(비용) 열 대신 일관되게 `Amount` 열을 집계합니다. 또한 계정 유형(예: 'Income')으로 필터링하기 위해 `chart_of_accounts`와 `JOIN`하지 못하는 경우도 많습니다.
2.  **불필요한 변환 추가**: 모델은 요청하지 않은 `DISTINCT` 절이나 추가 필터(예: `Transaction_TYPE = 'invoice'`)로 쿼리를 자주 복잡하게 만들어 결과를 바꿉니다.
3.  **잘못된 열 선택**: "모든 거래 보여 주기" 쿼리에서 기대되는 `SELECT DISTINCT Transaction_ID` 대신 `SELECT *`를 사용하는 경우가 많아 스키마 불일치로 이어집니다. 집계에 잘못된 열 이름을 생성하기도 합니다(예: `transaction_date` 대신 `max(transaction_date)`).
4.  **불완전한 필터링**: `OR` 조건을 놓치거나(예: 누군가"와"의 거래에서 `Customers`와 `Vendor`를 모두 확인하는 것) 아예 잘못된 열로 필터링하는 경우가 많습니다.

이 심층 분석을 바탕으로, 반복되는 문제를 해결하기 위해 훨씬 더 구체적이고 스키마에 근거한 지침이 담긴 `prompt_v3.txt`를 만듭니다.

`prompt_v3.txt`의 주요 추가 사항:

```text
### CORE QUERY GENERATION GUIDELINES

1.  **Use Correct Schema**: Use exact table and column names...
2.  **Simplicity First**: Keep the query as simple as possible...
...

### ADVANCED QUERY PATTERNS

5.  **Financial Queries (Revenue, Sales, Expenses)**:
    -   **Metric Selection**:
        -   For revenue, income, sales, or money **received**: aggregate the `Credit` column.
        -   For expenses, bills, or money **spent**: aggregate the `Debit` column.
        -   Use the `Amount` column only when...
    -   **Categorical Financial Queries**: For questions involving financial categories... you **MUST** `JOIN` `master_txn_table` with `chart_of_accounts`...

6.  **Filtering Logic**:
    -   **Ambiguous Parties**: For questions about transactions "with" or "involving" a person or company, you **MUST** check both `Customers` and `Vendor` columns. E.g., `WHERE Customers = 'Name' OR Vendor = 'Name'`.
    -   **Avoid Extra Filters**: Do not add implicit filters...

7.  **Column Selection and Naming**:
    -   **Avoid `SELECT *`**: When asked to "show all transactions", return only `DISTINCT Transaction_ID`...
    -   **"Most Recent" / "Last" Queries**: To get the 'most recent' or 'last' record, use `ORDER BY Transaction_DATE DESC LIMIT 1`. This preserves the original column names... Avoid using `MAX()`...

```

이 새 규칙들은 일반적이도록 설계되었지만 관찰된 실패 패턴을 직접 겨냥합니다.

**`prompt_v3.txt`로 평가 다시 실행하기:**

```python
import asyncio
from ragas_examples.text2sql.evals import text2sql_experiment, load_dataset


async def run_v3_evaluation():
    """Run evaluation with prompt v3."""
    # Load dataset
    dataset = load_dataset()
    print(f"Dataset loaded with {len(dataset)} samples")

    # Run experiment
    results = await text2sql_experiment.arun(
        dataset,
        name="gpt-5-mini-prompt-v3",
        model="gpt-5-mini",
        prompt_file="prompt_v3.txt",
    )

    # Report results
    print(f"✅ gpt-5-mini-prompt-v3: {len(results)} cases evaluated")

    # Calculate accuracy
    accuracy_rate = sum(
        1 for r in results if r["execution_accuracy"] == "correct"
    ) / max(1, len(results))
    print(f"gpt-5-mini-prompt-v3 Execution Accuracy: {accuracy_rate:.2%}")


await run_v3_evaluation()
```

`prompt_v3`로 실행 정확도가 60.61%에서 70.71%로 개선된 것을 볼 수 있습니다.

### 계속 반복하기 위한 핵심 원칙

`prompt_v3.txt`로 달성한 70% 정확도는 체계적인 반복의 힘을 보여 줍니다. 이 과정을 계속해 정확도를 더 높일 수 있습니다.

**계속 반복하기 위한 핵심 원칙:**

- 각 반복은 최신 결과에서 **빈도가 높은 오류 패턴 3-5개**를 겨냥해야 합니다
- 과적합을 피하기 위해 새 규칙을 **일반적이고 스키마에 근거하게** 유지하세요
- 2-3회 연속 반복하는 동안 **정확도가 정체되면 멈추세요**
- 프롬프트 개선이 정체되면 더 나은 모델로 실험하거나, sql 오류를 LLM에 돌려주어 수정하게 함으로써 실제 에이전트 흐름으로 만들어 볼 수 있습니다.

## 결과 비교하기

모든 프롬프트 버전을 실행한 다음 최종 결과를 비교할 수 있습니다.

| 프롬프트 | 실행 정확도 | 결과 CSV |
|---|---|---|
| v1 (`prompt.txt`) | 2.02% | `experiments/...-prompt-v1.csv` |
| v2 (`prompt_v2.txt`) | 60.61% | `experiments/...-prompt-v2.csv` |
| v3 (`prompt_v3.txt`) | 70.71% | `experiments/...-prompt-v3.csv` |

**진행 상황 분석:**

- **v1 → v2**: 기본적인 중복 제거와 비즈니스 로직 지침으로 2.02%에서 60.61%로 58퍼센트포인트나 크게 상승
- **v2 → v3**: 향상된 재무 쿼리 지침, 더 나은 필터링 로직, 열 선택 규칙으로 60.61%에서 70.71%로 10퍼센트포인트 추가 개선
- 개선 사항은 오류 분석으로 식별한 구체적인 실패 패턴, 즉 재무 개념, 불필요한 변환, 불완전한 필터링을 겨냥합니다

## 결론

이 안내서는 text-to-SQL 시스템을 위한 체계적인 평가 과정을 만드는 방법을 보여 주었습니다.

**핵심 요점:**

- 실제 쿼리 결과를 비교하는 실행 정확도 지표를 설정하세요
- 반복 과정을 따르세요: 평가 → 오류 분석 → 개선 → 반복

이 평가 프레임워크는 시스템을 측정하고 개선하는 신뢰할 수 있는 방법을 제공하며, Ragas가 조율과 결과 집계를 자동으로 처리합니다.
