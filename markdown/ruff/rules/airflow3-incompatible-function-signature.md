<!-- 원문: https://docs.astral.sh/ruff/rules/airflow3-incompatible-function-signature/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow3-incompatible-function-signature (AIR303)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.0">0.16.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow3-incompatible-function-signature%27%20OR%20AIR303)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Ffunction_signature_change_in_3.rs#L39" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

## 하는 일

키워드 인수만 받도록 변경된 함수, 매개변수 순서 변경, 매개변수 타입 변경 등 함수 시그니처 변경으로 인해 Airflow 3.0에서 런타임 오류를 발생시키는 Airflow 함수 호출을 검사합니다.

## 왜 나쁜가요?

Airflow 3.0에서는 함수 시그니처가 변경되었습니다. Airflow 2.x에서 동작하던 코드를 Airflow 3.0에서 업데이트하지 않으면 런타임 오류가 발생합니다.

## 예제

```python
from airflow.lineage.hook import HookLineageCollector

collector = HookLineageCollector()
# Passing positional arguments will raise a runtime error in Airflow 3.0
collector.create_asset("s3://bucket/key")
```

다음과 같이 고칩니다.

```python
from airflow.lineage.hook import HookLineageCollector

collector = HookLineageCollector()
# Passing arguments as keyword arguments instead of positional arguments
collector.create_asset(uri="s3://bucket/key")
```
