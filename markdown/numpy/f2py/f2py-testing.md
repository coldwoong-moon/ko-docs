<!-- 원문: https://numpy.org/doc/stable/f2py/f2py-testing.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# F2PY 테스트 스위트

F2PY의 테스트 스위트는 `numpy/f2py/tests` 디렉터리에 있습니다. 그 목적은 Fortran 언어 기능이 Python으로 올바르게 변환되는지 확인하는 것입니다. 예를 들어 Fortran에서는 사용자가 배열의 시작 인덱스와 끝 인덱스를 지정할 수 있습니다. 이 동작은 배열이 반드시 인덱스 0부터 시작하는, 생성된 CPython 라이브러리로 변환됩니다.

테스트 스위트의 디렉터리는 다음과 같습니다:

```python
./tests/
├── __init__.py
├── src
│   ├── abstract_interface
│   ├── array_from_pyobj
│   ├── // ... several test folders
│   └── string
├── test_abstract_interface.py
├── test_array_from_pyobj.py
├── // ... several test files
├── test_symbolic.py
└── util.py
```

`test_`로 시작하는 파일에는 Fortran 파일 파싱부터 모듈 문서 확인까지 f2py의 여러 측면에 대한 테스트가 들어 있습니다. `src` 디렉터리에는 테스트 대상인 Fortran 소스 파일이 있습니다. `util.py`에는 테스트 중에 임시 위치를 사용해 Fortran 모듈을 빌드하고 임포트하는 유틸리티 함수가 있습니다.

## 테스트 추가하기

F2PY의 현재 테스트 스위트는 `pytest` 이전에 만들어졌으므로 픽스처를 사용하지 않습니다. 대신 테스트 파일에는 `util.py`에 있는 `F2PyTest` 클래스를 상속하는 테스트 클래스가 들어 있습니다.

```python
 1    backend = SimplifiedMesonBackend(
 2        modulename=module_name,
 3        sources=source_files,
 4        extra_objects=kwargs.get("extra_objects", []),
 5        build_dir=build_dir,
 6        include_dirs=kwargs.get("include_dirs", []),
 7        library_dirs=kwargs.get("library_dirs", []),
 8        libraries=kwargs.get("libraries", []),
 9        define_macros=kwargs.get("define_macros", []),
10        undef_macros=kwargs.get("undef_macros", []),
```

이 클래스에는 테스트 소스 파일을 파싱하고 컴파일하는 여러 도우미 함수가 있습니다. 자식 클래스는 `sources` 데이터 멤버를 재정의하여 자체 소스 파일을 제공할 수 있습니다. 그러면 이 슈퍼클래스는 객체를 만들 때 추가된 소스 파일을 컴파일하고, 그 함수들을 `self.module` 데이터 멤버에 추가합니다. 따라서 자식 클래스는 `self.module.[fortran_function_name]`을 호출하여 소스 파일에 지정된 포트란 함수에 접근할 수 있습니다.

버전 v2.0.0b1에 추가.

각 `f2py` 테스트는 호스트 컴퓨터에 Fortran 컴파일러가 없더라도 실패 없이 실행되어야 합니다. 이를 위해 `CompilerChecker`를 사용하며, 이는 기본적으로 `meson`에 의존하는 유틸리티 모음인 `has_{c,f77,f90,fortran}_compiler()`를 제공합니다.

`test_f2py2e`의 CLI 테스트에서 `meson`을 호출하거나 다른 방식으로 컴파일러에 의존할 것으로 예상되는 플래그는 `f2pycli()` 대신 `compiler_check_f2pycli()`를 호출해야 합니다.

### 예

`add-test.f`라는 파일에 들어 있는 다음 서브루틴들을 살펴보세요

```fortran
        subroutine addb(k)
          real(8), intent(inout) :: k(:)
          k=k+1
        endsubroutine

        subroutine addc(w,k)
          real(8), intent(in) :: w(:)
          real(8), intent(out) :: k(size(w))
          k=w+1
        endsubroutine
```

첫 번째 루틴 *addb*는 단순히 배열을 받아 요소를 1씩 증가시킵니다. 두 번째 서브루틴 *addc*는 입력 배열 *w*의 요소보다 1만큼 큰 요소를 새 배열 *k*에 할당합니다.

테스트는 다음과 같이 구현할 수 있습니다:

```python
class TestAdd(util.F2PyTest):
    sources = [util.getpath("add-test.f")]

    def test_module(self):
        k = np.array([1, 2, 3], dtype=np.float64)
        w = np.array([1, 2, 3], dtype=np.float64)
        self.module.addb(k)
        assert np.allclose(k, w + 1)
        self.module.addc([w, k])
        assert np.allclose(k, w + 1)
```

`sources` 데이터 멤버를 재정의하여 소스 파일을 제공합니다. 클래스 객체가 만들어질 때 소스 파일이 컴파일되고 서브루틴이 모듈 데이터 멤버에 연결됩니다. `test_module` 함수는 서브루틴을 호출하고 그 결과를 테스트합니다.
