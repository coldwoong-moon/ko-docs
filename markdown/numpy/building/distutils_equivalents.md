<!-- 원문: https://numpy.org/doc/stable/building/distutils_equivalents.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Meson과 `distutils`의 작업 방식

*이전 워크플로(numpy.distutils 기반, 더 이상 해당되지 않음):*

1. `python runtests.py`
2. `python setup.py build_ext -i` + `export PYTHONPATH=/home/username/path/to/numpy/reporoot` (그런 다음 NumPy의 순수 Python 코드를 편집하고 `python some_script.py`로 실행합니다).
3. `python setup.py develop` - (2)와 비슷하지만, 제자리 빌드가 환경에서 영구적으로 보이게 됩니다.
4. `python setup.py bdist_wheel` + `pip install dist/numpy*.whl` - 현재 환경에서 휠을 빌드하고 설치합니다.
5. `pip install .` - `pyproject.toml`에 있는 의존성을 대상으로 격리된 빌드 환경에서 휠을 빌드하고 설치합니다. *참고: 이것은 보통 개발용 설치에 올바른 명령이 아니므로 주의하세요. 일반적으로는 (4)나 다음 명령을 사용합니다.* `pip install . -v --no-build-isolation`.

*새 워크플로(Meson과 meson-python 기반):*

1. `spin test`
2. `pip install -e . --no-build-isolation` (참고: NumPy 자체를 작업할 때만 사용합니다. 자세한 내용은 [IDE 지원과 편집 가능 설치](index.md#meson-editable-installs)를 참고하세요)
3. (2)와 동일
4. `python -m build --no-isolation` + `pip install dist/numpy*.whl` - [pypa/build](https://pypa-build.readthedocs.io/en/latest/) 를 참고하세요.
5. `pip install .`
