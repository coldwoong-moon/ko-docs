<!-- 원문: https://docs.astral.sh/ruff/rules/io-error/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# io-error (E902)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27io-error%27%20OR%20E902)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Ferrors.rs#L28" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

이것은 일반적인 진단이 아니며, 디스크에서 파일을 읽을 수 없을 때 발생합니다.

## 왜 나쁜가요?

`IOError`는 개발 환경 설정에 오류가 있음을 나타냅니다. 예를 들어 사용자에게 해당 파일을 읽을 권한이 없거나 파일 시스템에 깨진 심볼릭 링크가 있을 수 있습니다.

## 예제

Linux 또는 macOS에서는 다음과 같습니다.

```shell
$ echo 'print("hello world!")' > a.py
$ chmod 000 a.py
$ ruff a.py
a.py:1:1: E902 Permission denied (os error 13)
Found 1 error.
```

## 참고 자료

- [UNIX 권한 소개](https://mason.gmu.edu/~montecin/UNIXpermiss.htm)
- [명령줄 기초: 심볼릭 링크](https://www.digitalocean.com/community/tutorials/workflow-symbolic-links)
