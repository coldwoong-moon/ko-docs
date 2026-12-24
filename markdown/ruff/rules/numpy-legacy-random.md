<!-- 원문: https://docs.astral.sh/ruff/rules/numpy-legacy-random/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# numpy-legacy-random (NPY002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.248">v0.0.248</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27numpy-legacy-random%27%20OR%20NPY002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fnumpy%2Frules%2Flegacy_random.rs#L50" target="_blank">소스 보기</a>
</small>

## 하는 일

레거시 `np.random` 함수 호출의 사용을 검사합니다.

## 왜 나쁜가요?

NumPy 문서의 [레거시 난수 생성][Legacy Random Generation]에는 다음과 같이 나와 있습니다.

> `RandomState`는 레거시 생성기에 대한 접근을 제공합니다... 이 클래스는
> 이전 버전의 NumPy가 생성했을 것과 동일한 난수가
> 반드시 필요한 경우에만
> 사용해야 합니다.

`random` 모듈에 직접 노출된 멤버는 전역 싱글턴 `RandomState` 인스턴스의 메서드에 대한 별칭인 편의 함수입니다. 새로운 `Generator`가 더 빠르고 통계적 특성도 더 좋으므로, NumPy는 `random` 모듈에 직접 노출된 확률 변량 생성 메서드 대신 전용 `Generator` 인스턴스를 사용하도록 권장합니다.

자세한 내용은 [무작위 샘플링][Random Sampling] 문서와 [NEP 19]를 참고하세요.

## 예제

```python
import numpy as np

np.random.seed(1337)
np.random.normal()
```

다음과 같이 고칩니다.

```python
rng = np.random.default_rng(1337)
rng.normal()
```

[legacy random generation]: https://numpy.org/doc/stable/reference/random/legacy.html#legacy
[nep 19]: https://numpy.org/neps/nep-0019-rng-policy.html
[random sampling]: https://numpy.org/doc/stable/reference/random/index.html#random-quick-start
