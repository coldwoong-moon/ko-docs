<!-- 원문: https://docs.astral.sh/ruff/rules/airflow3-suggested-update/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# airflow3-suggested-update (AIR311)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27airflow3-suggested-update%27%20OR%20AIR311)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fairflow%2Frules%2Fsuggested_to_update_3_0.rs#L40" target="_blank">소스 보기</a>
</small>

**[Airflow](../rules.md#airflow-air)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용 중단되었지만 아직 호환성 계층이 있는 Airflow 함수와 값의 사용을 검사합니다.

## 왜 나쁜가요?

Airflow 3.0은 사용 중단된 여러 함수, 멤버 및 기타 값을 제거했습니다. 일부에는 더 현대적인 대체 수단이 있습니다. 나머지는 용도가 너무 한정적이어서 Airflow에서 계속 유지 관리할 가치가 없다고 판단되었습니다. 이러한 심볼은 Airflow 3.0에서 여전히 잘 동작하지만 향후 버전에서 제거될 것으로 예상됩니다. 가능한 경우 사용자는 제거된 기능을 새로운 대안으로 바꿔야 합니다.

## 예제

```python
from airflow import Dataset


Dataset(uri="test://test/")
```

다음과 같이 고칩니다.

```python
from airflow.sdk import Asset


Asset(uri="test://test/")
```
