<!-- 원문: https://docs.astral.sh/ruff/rules/tarfile-ignore-zeros-true/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# tarfile-ignore-zeros-true

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.4">0.17.4</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27tarfile-ignore-zeros-true%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Ftarfile_ignore_zeros_true.rs#L40" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`ignore_zeros=True`로 여는 `tarfile` 아카이브를 검사합니다.

## 왜 나쁜가요?

기본적으로 `tarfile`은 첫 번째 빈 블록에서 멈춥니다. `ignore_zeros=True`를 지정하면 빈 블록과 *유효하지 않은* 블록을 건너뛰고 계속 읽으며, Python 문서에서는 이어 붙인 아카이브나 손상된 아카이브에만 이 모드를 권장합니다.

이 옵션은 대개 아카이브 끝 표시가 누락된 것을 허용하기 위해 활성화하지만, 다른 모든 구조 검사도 완화합니다. 그러면 아카이브의 내용이 잘못된 형식의 데이터에서 Python이 복구하는 방식에 따라 달라지므로, 조작된 아카이브는 더 엄격한 파서와 다른 멤버를 산출할 수 있습니다.

## 예제

```python
import tarfile

tar = tarfile.open("archive.tar", ignore_zeros=True)
```

다음과 같이 고칩니다.

```python
import tarfile

tar = tarfile.open("archive.tar")
```

## 참고 자료

- [Python 문서: `tarfile.TarFile`](https://docs.python.org/3/library/tarfile.html#tarfile.TarFile)
