<!-- 원문: https://docs.astral.sh/ruff/rules/call-datetime-without-tzinfo/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# call-datetime-without-tzinfo (DTZ001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.188">v0.0.188</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27call-datetime-without-tzinfo%27%20OR%20DTZ001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_datetimez%2Frules%2Fcall_datetime_without_tzinfo.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-datetimez](../rules.md#flake8-datetimez-dtz)** 린터에서 가져온 규칙입니다.

## 하는 일

시간대를 지정하지 않은 `datetime` 인스턴스 생성을 검사합니다.

## 왜 나쁜가요?

`datetime` 객체는 시간대 정보를 포함하지 않는다는 점에서 기본적으로 "나이브"합니다. "나이브" 객체는 이해하기 쉽지만 현실의 일부 측면을 무시하므로 미묘한 버그로 이어질 수 있습니다. "나이브" 객체와 달리 특정 시점을 나타내는, 시간대를 인식하는 `datetime` 객체를 사용하는 것이 좋습니다.

`tzinfo`에 `None`이 아닌 값을 제공하면 `datetime`이 시간대를 인식하게 만들 수 있습니다.

## 예제

```python
import datetime

datetime.datetime(2000, 1, 1, 0, 0, 0)
```

다음과 같이 고칩니다.

```python
import datetime

datetime.datetime(2000, 1, 1, 0, 0, 0, tzinfo=datetime.timezone.utc)
```

또는 Python 3.11 이상에서는 다음과 같이 합니다.

```python
import datetime

datetime.datetime(2000, 1, 1, 0, 0, 0, tzinfo=datetime.UTC)
```

## 참고 자료

- [Python 문서: 어웨어 객체와 나이브 객체](https://docs.python.org/3/library/datetime.html#aware-and-naive-objects)
