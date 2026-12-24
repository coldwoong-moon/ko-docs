<!-- 원문: https://docs.astral.sh/ruff/rules/airflow-variable-name-task-id-mismatch/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow-variable-name-task-id-mismatch (AIR001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow-variable-name-task-id-mismatch%27%20OR%20AIR001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Ftask_variable_name.rs#L35" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

## 하는 일

Airflow 연산자에서 태스크 변수 이름이 `task_id` 값과 일치하는지 검사합니다.

## 왜 나쁜가요?

Airflow 연산자를 초기화할 때는 일관성을 위해 변수 이름이 `task_id` 값과 일치해야 합니다. 이렇게 하면 Dag의 흐름을 따라가기가 쉬워집니다.

## 예제

```python
from airflow.operators import PythonOperator


incorrect_name = PythonOperator(task_id="my_task")
```

다음과 같이 고칩니다.

```python
from airflow.operators import PythonOperator


my_task = PythonOperator(task_id="my_task")
```
