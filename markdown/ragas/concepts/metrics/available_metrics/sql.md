<!-- 원문: https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/sql/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SQL


## 실행 기반 지표
이 지표들에서는 데이터베이스에서 SQL 쿼리를 실행한 다음 `response`를 기대 결과와 비교하는 방식으로 결과 SQL을 비교합니다.

### DataCompy 점수

`DataCompyScore` 지표는 두 pandas DataFrame을 비교하는 python 라이브러리인 DataCompy를 사용합니다. 이 라이브러리는 두 DataFrame을 비교하는 간단한 인터페이스와 차이점에 대한 상세한 보고서를 제공합니다. 이 지표에서는 `response`를 데이터베이스에서 실행하고 그 결과 데이터를 기대 데이터, 즉 `reference`와 비교합니다. 비교하려면 예제에서 보여 주듯이 `response`와 `reference`가 모두 쉼표로 구분된 값(CSV) 형식이어야 합니다.

DataFrame은 행 또는 열 단위로 비교할 수 있습니다. 이는 `mode` 매개변수로 구성할 수 있습니다.

모드가 `row`이면 행 단위로 비교합니다. 모드가 `column`이면 열 단위로 비교합니다.

$$
\text{Precision } = {|\text{Number of matching rows in response and reference}| \over |\text{Total number of rows in response}|}
$$

$$
\text{Recall } = {|\text{Number of matching rows in response and reference}| \over |\text{Total number of rows in reference}|}
$$

기본적으로 모드는 `row`로 설정되어 있고, 지표는 정밀도와 재현율의 조화 평균인 F1 점수입니다.

```python
from ragas.metrics.collections import DataCompyScore

data1 = """acct_id,dollar_amt,name,float_fld,date_fld
10000001234,123.45,George Maharis,14530.1555,2017-01-01
10000001235,0.45,Michael Bluth,1,2017-01-01
10000001236,1345,George Bluth,,2017-01-01
10000001237,123456,Bob Loblaw,345.12,2017-01-01
10000001238,1.05,Lucille Bluth,,2017-01-01
10000001238,1.05,Loose Seal Bluth,,2017-01-01
"""

data2 = """acct_id,dollar_amt,name,float_fld
10000001234,123.4,George Michael Bluth,14530.155
10000001235,0.45,Michael Bluth,
10000001236,1345,George Bluth,1
10000001237,123456,Robert Loblaw,345.12
10000001238,1.05,Loose Seal Bluth,111
"""

metric = DataCompyScore()
result = await metric.ascore(response=data1, reference=data2)
print(f"F1 Score: {result.value}")
print(f"Details: {result.reason}")
```

모드를 열 단위 비교로 바꾸려면 `mode` 매개변수를 `column`으로 설정하세요.

```python
metric = DataCompyScore(mode="columns", metric="recall")
result = await metric.ascore(response=data1, reference=data2)
```

---

### DataCompyScore(레거시)

!!! warning "사용 중단됨"
    `ragas.metrics`의 `DataCompyScore`는 사용 중단되었으며 향후 버전에서 제거됩니다. 위에서 보여 준 것처럼 `ragas.metrics.collections`의 `DataCompyScore`를 사용하세요.

레거시 `DataCompyScore`는 `SingleTurnSample` 스키마를 사용합니다.

```python
from ragas.metrics import DataCompyScore
from ragas.dataset_schema import SingleTurnSample

data1 = """acct_id,dollar_amt,name,float_fld,date_fld
10000001234,123.45,George Maharis,14530.1555,2017-01-01
10000001235,0.45,Michael Bluth,1,2017-01-01
10000001236,1345,George Bluth,,2017-01-01
10000001237,123456,Bob Loblaw,345.12,2017-01-01
10000001238,1.05,Lucille Bluth,,2017-01-01
10000001238,1.05,Loose Seal Bluth,,2017-01-01
"""

data2 = """acct_id,dollar_amt,name,float_fld
10000001234,123.4,George Michael Bluth,14530.155
10000001235,0.45,Michael Bluth,
10000001236,1345,George Bluth,1
10000001237,123456,Robert Loblaw,345.12
10000001238,1.05,Loose Seal Bluth,111
"""
sample = SingleTurnSample(response=data1, reference=data2)
scorer = DataCompyScore()
await scorer.single_turn_ascore(sample)
```
모드를 열 단위 비교로 바꾸려면 `mode` 매개변수를 `column`으로 설정하세요.


```python
scorer = DataCompyScore(mode="column", metric="recall")
```

## 비실행 기반 지표

데이터베이스에서 SQL 쿼리를 실행하는 것은 시간이 오래 걸리고 때로는 불가능할 수 있습니다. 이런 경우 비실행 기반 지표를 사용해 SQL 쿼리를 평가할 수 있습니다. 이 지표들은 데이터베이스에서 실행하지 않고 SQL 쿼리를 직접 비교합니다.

### SQL 의미 동등성

`SQLSemanticEquivalence`는 생성된 SQL 쿼리가 참조 쿼리와 의미상 동등한지 평가하는 지표입니다. 이 지표는 LLM을 사용해 제공된 데이터베이스 스키마의 맥락에서 두 쿼리를 분석하고 같은 결과를 만들어 내는지 판단합니다.

이진 지표입니다.

- **1.0**: SQL 쿼리가 의미상 동등합니다
- **0.0**: SQL 쿼리가 동등하지 않습니다

이 지표는 정확한 동등성 판단을 위해 데이터베이스 스키마의 맥락을 고려하며, 의미에 영향을 주지 않는 구문상의 차이(예: `active = 1`과 `active = true`)를 감안합니다.

```python
from openai import AsyncOpenAI
from ragas.llms.base import llm_factory
from ragas.metrics.collections import SQLSemanticEquivalence

# Initialize the LLM
client = AsyncOpenAI()
llm = llm_factory("gpt-4o-mini", client=client)

# Create the metric
metric = SQLSemanticEquivalence(llm=llm)

# Evaluate SQL equivalence
result = await metric.ascore(
    response="""
        SELECT p.product_name, SUM(oi.quantity) AS total_quantity
        FROM order_items oi
        JOIN products p ON oi.product_id = p.product_id
        GROUP BY p.product_name;
    """,
    reference="""
        SELECT products.product_name, SUM(order_items.quantity) AS total_quantity
        FROM order_items
        INNER JOIN products ON order_items.product_id = products.product_id
        GROUP BY products.product_name;
    """,
    reference_contexts=[
        """
        Table order_items:
        - order_item_id: INT
        - order_id: INT
        - product_id: INT
        - quantity: INT
        """,
        """
        Table products:
        - product_id: INT
        - product_name: VARCHAR
        - price: DECIMAL
        """,
    ],
)

print(f"Equivalent: {result.value == 1.0}")
print(f"Explanation: {result.reason}")
```

결과에는 두 쿼리에 대한 설명과 동등성 판단의 근거가 포함됩니다.

---

### LLMSQLEquivalence(레거시)

!!! warning "사용 중단됨"
    `LLMSQLEquivalence`는 사용 중단되었으며 향후 버전에서 제거됩니다. 위에서 보여 준 것처럼 `ragas.metrics.collections`의 `SQLSemanticEquivalence`를 사용하세요.

`LLMSQLEquivalence`는 SQL 의미 동등성을 평가하는 레거시 지표입니다. `SingleTurnSample` 스키마를 사용하며 LLM을 따로 설정해야 합니다.

```python
from ragas.metrics import LLMSQLEquivalence
from ragas.dataset_schema import SingleTurnSample

sample = SingleTurnSample(
    response="""
        SELECT p.product_name, SUM(oi.quantity) AS total_quantity
        FROM order_items oi
        JOIN products p ON oi.product_id = p.product_id
        GROUP BY p.product_name;
    """,
    reference="""
        SELECT p.product_name, COUNT(oi.quantity) AS total_quantity
        FROM order_items oi
        JOIN products p ON oi.product_id = p.product_id
        GROUP BY p.product_name;
    """,
    reference_contexts=[
        """
        Table order_items:
        - order_item_id: INT
        - order_id: INT
        - product_id: INT
        - quantity: INT
        """,
        """
        Table products:
        - product_id: INT
        - product_name: VARCHAR
        - price: DECIMAL
        """,
    ],
)

scorer = LLMSQLEquivalence()
scorer.llm = openai_model
await scorer.single_turn_ascore(sample)
```
