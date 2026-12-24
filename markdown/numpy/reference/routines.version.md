<!-- 원문: https://numpy.org/doc/stable/reference/routines.version.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 버전 정보

`numpy.version` 하위 모듈에는 설치된 `numpy` 패키지의 정확한 버전에 대해 더 자세한 정보를 노출하는 여러 상수가 포함되어 있습니다.

**numpy.version.version**
  설치된 패키지의 버전 문자열로, `numpy.__version__`과 일치합니다.

**numpy.version.full_version**
  버전 문자열로, `numpy.version.version`과 같습니다.

**numpy.version.short_version**
  로컬 빌드 식별자가 없는 버전 문자열입니다.

  예제

  ```python
  >>> np.__version__
  '2.1.0.dev0+git20240319.2ea7ce0'  # may vary
  >>> np.version.short_version
  '2.1.0.dev0'  # may vary
  ```

**numpy.version.git_revision**
  `numpy`가 빌드된 커밋의 git 해시를 담은 문자열입니다.

**numpy.version.release**
  이 버전이 `numpy` 릴리스이면 `True`, 개발 버전이면 `False`입니다.
