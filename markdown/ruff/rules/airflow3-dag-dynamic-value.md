<!-- 원문: https://docs.astral.sh/ruff/rules/airflow3-dag-dynamic-value/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow3-dag-dynamic-value (AIR304)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.6">0.15.6</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow3-dag-dynamic-value%27%20OR%20AIR304)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fruntime_value_in_dag_or_task.rs#L40" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Airflow Dag 또는 태스크 생성자의 인수로 사용되는, 런타임마다 값이 달라지는 함수(`datetime.now()` 등)의 호출을 검사합니다.

## 왜 나쁜가요?

런타임마다 달라지는 값을 Dag나 태스크 생성자의 인수로 사용하면 파싱할 때마다 직렬화된 Dag 해시가 바뀌어 `dag_version`과 `serialized_dag` 테이블에 Dag 버전이 무한히 생성됩니다. 이로 인해 데이터베이스가 무제한으로 커지고 결국 메모리 부족 상태가 발생할 수 있습니다.

## 예제

```python
from datetime import datetime

from airflow import DAG

dag = DAG(dag_id="my_dag", start_date=datetime.now())
```

다음과 같이 고칩니다.

```python
from datetime import datetime

from airflow import DAG

dag = DAG(dag_id="my_dag", start_date=datetime(2024, 1, 1))
```
