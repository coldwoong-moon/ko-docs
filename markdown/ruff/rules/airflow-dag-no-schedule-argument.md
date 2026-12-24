<!-- 원문: https://docs.astral.sh/ruff/rules/airflow-dag-no-schedule-argument/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow-dag-no-schedule-argument (AIR002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow-dag-no-schedule-argument%27%20OR%20AIR002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fdag_schedule_argument.rs#L44" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

## 하는 일

명시적인 `schedule`(Airflow 1에서는 `schedule_interval`) 매개변수가 없는 `DAG()` 클래스나 `@dag()` 데코레이터를 검사합니다.

## 왜 나쁜가요?

Airflow 2의 `schedule`과 Airflow 1의 `schedule_interval` 매개변수의 기본값은 `timedelta(days=1)`이며, 이는 사용자가 원하는 값인 경우가 거의 없습니다. Airflow 3은 기본값을 `None`으로 변경했으므로 암시적 기본값을 사용하는 기존 Dag가 동작하지 않게 됩니다.

Dag에 명시적인 `schedule` / `schedule_interval` 인수가 없으면 Airflow 2는 매일(`start_date`로 결정되는 시각에) 실행을 예약합니다. 이러한 Dag는 Airflow 3에서 더 이상 전혀 예약되지 않으며, 사용자에게 예외나 다른 메시지도 표시되지 않습니다.

## 예제

```python
from airflow import DAG


# Using the implicit default schedule.
dag = DAG(dag_id="my_dag")
```

다음과 같이 고칩니다.

```python
from datetime import timedelta

from airflow import DAG


dag = DAG(dag_id="my_dag", schedule=timedelta(days=1))
```
