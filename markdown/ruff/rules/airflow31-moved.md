<!-- 원문: https://docs.astral.sh/ruff/rules/airflow31-moved/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow31-moved (AIR321)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.1">0.15.1</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow31-moved%27%20OR%20AIR321)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fmoved_in_3_1.rs#L34" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Airflow 3.1에서 사용 중단되었거나 옮겨진 Airflow 함수와 값의 사용을 검사합니다.

## 왜 나쁜가요?

Airflow 3.1은 여러 함수, 멤버 및 기타 값을 사용 중단하거나 옮겼습니다.

## 예제

```python
from airflow.utils.timezone import convert_to_utc
from datetime import datetime

convert_to_utc(datetime.now())
```

다음과 같이 고칩니다.

```python
from airflow.sdk.timezone import convert_to_utc
from datetime import datetime

convert_to_utc(datetime.now())
```
