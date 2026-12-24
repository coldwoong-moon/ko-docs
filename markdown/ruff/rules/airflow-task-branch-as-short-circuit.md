<!-- 원문: https://docs.astral.sh/ruff/rules/airflow-task-branch-as-short-circuit/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow-task-branch-as-short-circuit (AIR004)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.12">0.15.12</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow-task-branch-as-short-circuit%27%20OR%20AIR004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Ftask_branch_as_short_circuit.rs#L73" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`@task.branch`로 데코레이트된 함수나 `BranchPythonOperator` 콜러블에서 단락(short-circuit) 패턴으로 대체할 수 있는 분기 로직을 검사합니다.

## 왜 나쁜가요?

분기 함수에 `return` 문이 두 개 이상 있고 그중 정확히 하나만 비어 있지 않은 목록을 반환하면, 그 함수는 사실상 단락 연산자로 동작합니다. 이런 경우 `@task.short_circuit`이나 `ShortCircuitOperator`를 사용하는 편이 더 단순하고 읽기 쉽습니다.

## 예제

`TaskFlow` API를 사용하는 경우:

```python
from airflow.decorators import task


@task.branch
def my_task():
    if condition:
        return ["my_downstream_task"]
    return []
```

다음과 같이 고칩니다.

```python
from airflow.decorators import task


@task.short_circuit
def my_task():
    return condition
```

표준 연산자 API를 사용하는 경우:

```python
from airflow.operators.python import BranchPythonOperator


def my_callable():
    if condition:
        return ["my_downstream_task"]
    return []


task = BranchPythonOperator(task_id="my_task", python_callable=my_callable)
```

다음과 같이 고칩니다.

```python
from airflow.operators.python import ShortCircuitOperator


def my_callable():
    return condition


task = ShortCircuitOperator(task_id="my_task", python_callable=my_callable)
```
