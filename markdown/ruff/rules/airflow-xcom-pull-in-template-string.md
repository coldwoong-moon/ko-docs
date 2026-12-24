<!-- 원문: https://docs.astral.sh/ruff/rules/airflow-xcom-pull-in-template-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow-xcom-pull-in-template-string (AIR201)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.11">0.15.11</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow-xcom-pull-in-template-string%27%20OR%20AIR201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fxcom_pull_in_template_string.rs#L52" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

다른 태스크의 출력을 가져오기 위해 단일 `xcom_pull` 호출이 들어 있는 Jinja 템플릿 문자열을 사용하는 Airflow 연산자 키워드 인수를 검사합니다.

## 왜 나쁜가요?

업스트림 태스크의 출력에 접근하기 위해 `{{ ti.xcom_pull(task_ids='some_task') }}`를 문자열 템플릿으로 사용하는 것은 태스크 객체의 `.output` 어트리뷰트를 직접 사용하는 것보다 읽기 어렵고 오류가 발생하기 쉽습니다. `.output` 어트리뷰트는 더 나은 IDE 지원을 제공하고 태스크 의존성을 더 명시적으로 만듭니다.

## 예제

```python
from airflow.operators.python import PythonOperator


task_1 = PythonOperator(task_id="task_1", python_callable=my_func)
task_2 = PythonOperator(
    task_id="task_2",
    op_args="{{ ti.xcom_pull(task_ids='task_1') }}",
)
```

다음과 같이 고칩니다.

```python
from airflow.operators.python import PythonOperator


task_1 = PythonOperator(task_id="task_1", python_callable=my_func)
task_2 = PythonOperator(
    task_id="task_2",
    op_args=task_1.output,
)
```

## 수정 안전성

스코프에서 태스크 ID와 일치하는 변수가 `XCom` 값을 생성한 Airflow 태스크 객체가 아닐 수 있으므로 이 수정은 항상 안전하지 않습니다.
