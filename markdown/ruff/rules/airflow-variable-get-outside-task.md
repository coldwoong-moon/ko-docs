<!-- 원문: https://docs.astral.sh/ruff/rules/airflow-variable-get-outside-task/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow-variable-get-outside-task (AIR003)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.6">0.15.6</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow-variable-get-outside-task%27%20OR%20AIR003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fvariable_get_outside_task.rs#L61" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Airflow 태스크 실행 컨텍스트 밖(즉 `@task` 데코레이트 함수와 연산자의 `execute()` 메서드 밖)에서의 `Variable.get()` 호출을 검사합니다.

## 왜 나쁜가요?

모듈 수준이나 연산자 생성자 인수에서 `Variable.get()`을 호출하면 스케줄러가 Dag 파일을 파싱할 때마다 데이터베이스 쿼리가 발생합니다. 이로 인해 Dag 파싱 성능이 저하될 수 있으며, 경우에 따라 Dag 파일이 완전히 파싱되기 전에 타임아웃될 수 있습니다.

대신 태스크 실행 시점까지 조회를 미루는 Jinja 템플릿(`{{ var.value.my_var }}` 또는 `{{ var.json.my_var }}`)을 통해 Airflow Variable을 연산자에 전달하세요.

`@task` 데코레이트 함수와 연산자의 `execute()` 메서드 안의 `Variable.get()`은 Dag 파싱 중이 아니라 태스크 실행 중에만 실행되므로 문제가 없습니다.

이 규칙은 태스크 실행 시점에만 호출되는 헬퍼 함수(예: `PythonOperator`에 `python_callable`로 전달된 함수)에 대해 거짓 양성을 낼 수 있다는 점에 유의하세요. 이런 경우 `# noqa: AIR003`으로 진단을 억제하세요.

## 예제

```python
from airflow.sdk import DAG, Variable
from airflow.operators.bash import BashOperator


foo = Variable.get("foo")

with DAG(dag_id="example"):
    BashOperator(task_id="bad", bash_command="echo $FOO", env={"FOO": foo})
```

다음과 같이 고칩니다.

```python
from airflow.sdk import DAG
from airflow.operators.bash import BashOperator


with DAG(dag_id="example"):
    BashOperator(
        task_id="good",
        bash_command="echo $FOO",
        env={"FOO": "{{ var.value.foo }}"},
    )
```
