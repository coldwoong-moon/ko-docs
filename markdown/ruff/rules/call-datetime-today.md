<!-- 원문: https://docs.astral.sh/ruff/rules/call-datetime-today/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# call-datetime-today (DTZ002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27call-datetime-today%27%20OR%20DTZ002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_datetimez%2Frules%2Fcall_datetime_today.rs#L53" target="_blank">소스 보기</a>
</small>

**[flake8-datetimez](../rules.md#flake8-datetimez-dtz)** 린터에서 가져온 규칙입니다.

## 하는 일

`datetime.datetime.today()`의 사용을 검사합니다.

## 왜 나쁜가요?

`datetime` 객체는 시간대 정보를 포함하지 않는다는 점에서 기본적으로 "나이브"합니다. "나이브" 객체는 이해하기 쉽지만 현실의 일부 측면을 무시하므로 미묘한 버그로 이어질 수 있습니다. "나이브" 객체와 달리 특정 시점을 나타내는, 시간대를 인식하는 `datetime` 객체를 사용하는 것이 좋습니다.

`datetime.datetime.today()`는 "나이브" 객체를 만듭니다. 대신 `datetime.datetime.now(tz=...)`를 사용하여 시간대를 인식하는 객체를 만드세요.

`today()`라는 이름은 달력상의 날짜를 연상시키므로 오해를 일으킬 수 있지만, 실제로는 현재 현지 날짜와 시간을 `datetime`으로 반환합니다. 이 때문에 코드를 읽을 때 의도를 추론하기가 더 어려울 수 있습니다.

## 예제

```python
import datetime

datetime.datetime.today()
```

다음과 같이 고칩니다.

```python
import datetime

datetime.datetime.now(tz=datetime.timezone.utc)
```

또는 Python 3.11 이상에서는 다음과 같이 합니다.

```python
import datetime

datetime.datetime.now(tz=datetime.UTC)
```

## 참고 자료

- [Python 문서: 어웨어 객체와 나이브 객체](https://docs.python.org/3/library/datetime.html#aware-and-naive-objects)
