<!-- 원문: https://docs.astral.sh/ruff/rules/airflow3-suggested-to-move-to-provider/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow3-suggested-to-move-to-provider (AIR312)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow3-suggested-to-move-to-provider%27%20OR%20AIR312)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fsuggested_to_move_to_provider_in_3.rs#L54" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

프로바이더로 옮겨졌지만 아직 호환성 계층이 있는 Airflow 함수와 값(예: `apache-airflow-providers-standard`)의 사용을 검사합니다.

## 왜 나쁜가요?

Airflow 3.0은 사용 중단된 여러 함수, 멤버 및 기타 값을 프로바이더로 옮겼습니다. 이러한 심볼은 Airflow 3.0에서 여전히 잘 동작하지만 향후 버전에서 제거될 것으로 예상됩니다. 사용자는 해당 프로바이더를 설치하고 원래 사용처를 프로바이더에 있는 것으로 바꾸는 것이 좋습니다.

## 예제

```python
from airflow.operators.python import PythonOperator


def print_context(ds=None, **kwargs):
    print(kwargs)
    print(ds)


print_the_context = PythonOperator(
    task_id="print_the_context", python_callable=print_context
)
```

다음과 같이 고칩니다.

```python
from airflow.providers.standard.operators.python import PythonOperator


def print_context(ds=None, **kwargs):
    print(kwargs)
    print(ds)


print_the_context = PythonOperator(
    task_id="print_the_context", python_callable=print_context
)
```
