<!-- 원문: https://numpy.org/doc/stable/reference/distutils_status_migration.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# `numpy.distutils`의 상태와 마이그레이션 조언

`numpy.distutils`는 NumPy `2.5.0`에서 제거되었습니다.

## 마이그레이션 조언

마이그레이션하기에 좋은 빌드 시스템이 여러 가지 있습니다. 패키지에 컴파일된 코드가 있고(그렇지 않다면 Poetry, Hatch, PDM이 제공하는 빌드 백엔드 등 좋은 선택지가 여러 가지 있습니다) 잘 설계되고 현대적이며 신뢰할 수 있는 빌드 시스템을 사용하고 싶다면, 다음을 권장합니다.

1. [Meson](https://mesonbuild.com/)과 [meson-python](https://meson-python.readthedocs.io) 빌드 백엔드
2. [CMake](https://cmake.org/)와 [scikit-build-core](https://scikit-build-core.readthedocs.io/en/latest/) 빌드 백엔드

요구 사항이 크지 않고(간단한 Cython/C 확장만 있고 Fortran, BLAS/LAPACK, 중첩된 `setup.py` 파일이나 `numpy.distutils`의 다른 기능이 필요 없는 경우) 지금까지 `numpy.distutils`에 만족해 왔다면, `setuptools`로 전환하는 것도 고려할 수 있습니다. `numpy.distutils`의 기능 대부분은 `setuptools`로 이식될 가능성이 낮다는 점에 유의하세요.

### Meson으로 이전하기

SciPy는 1.9.0 릴리스에서 Meson과 meson-python으로 이전했습니다. 이 과정에서 Meson의 Python 지원과 `numpy.distutils`와의 기능 동등성에 관해 남아 있던 문제가 해결되었습니다. *참고: 동등성이란 큰 상위 집합을 의미합니다(Meson은 좋은 범용 빌드 시스템이기 때문입니다). BLAS/LAPACK 라이브러리 선택과 관련된 몇 가지 편의 기능만 빠져 있습니다*. SciPy는 `numpy.distutils`가 제공하는 거의 모든 기능을 사용하므로, SciPy가 Meson을 빌드 시스템으로 사용해 성공적으로 릴리스했다면 마이그레이션을 막는 문제는 더 이상 남아 있지 않을 것이며, SciPy는 마이그레이션하는 다른 패키지에 좋은 참고 자료가 될 것입니다. SciPy 마이그레이션에 대한 자세한 내용은 다음을 참고하세요.

- [RFC: switch to Meson as a build system](https://github.com/scipy/scipy/issues/13615)
- [Tracking issue for Meson support](https://github.com/rgommers/scipy/issues/22)

NumPy는 1.26 릴리스에서 Meson으로 마이그레이션했습니다.

### CMake / scikit-build로 이전하기

scikit-build의 차세대 버전은 [scikit-build-core](https://scikit-build-core.readthedocs.io/en/latest/)라고 합니다. 이전의 `scikit-build`는 내부적으로 `setuptools`를 사용했지만, 다시 작성된 버전은 그렇지 않습니다. Meson과 마찬가지로 CMake도 좋은 범용 빌드 시스템입니다.

### `setuptools`로 이전하기

역사적인 이유로만 `numpy.distutils`를 사용하고 `setuptools`도 지원하는 기능 외에는 실제로 사용하지 않는 프로젝트라면, `setuptools`로 이전하는 것이 노력이 가장 적게 드는 해결책일 가능성이 높습니다. 이를 판단할 수 있도록, `setuptools`에는 *없는* `numpy.distutils` 기능을 정리하면 다음과 같습니다.

- 중첩된 `setup.py` 파일
- Fortran 빌드 지원
- BLAS/LAPACK 라이브러리 지원(OpenBLAS, MKL, ATLAS, Netlib LAPACK/BLAS, BLIS, 64비트 ILP 인터페이스 등)
- FFTW, UMFPACK 같은 몇 가지 다른 과학 라이브러리 지원
- 더 나은 MinGW 지원
- 컴파일러별 빌드 플래그 사용자 정의(예: *-O3*와 *SSE2* 플래그가 기본값)
- 간단한 사용자 빌드 구성 시스템. [site.cfg.example](https://github.com/numpy/numpy/blob/v1.25.2/site.cfg.example)을 참고하세요
- SIMD intrinsic 지원
- `.c`/`.h` 파일을 위한 NumPy 고유의 `.src` 템플릿 형식 지원

가장 널리 사용되는 기능은 중첩된 `setup.py` 파일입니다. 프로젝트가 `setup.py` 파일을 두어 개만 사용한다면, 그 파일들의 내용을 모두 하나의 `setup.py` 파일로 합친 다음 `setuptools`로 이전하는 것도 합리적일 수 있습니다. 이때는 모든 `Configuration` 인스턴스를 없애고 대신 `Extension`을 사용해야 합니다. 예를 들면 다음과 같습니다:

```python
from distutils.core import setup
from distutils.extension import Extension
setup(name='foobar',
      version='1.0',
      ext_modules=[
          Extension('foopkg.foo', ['foo.c']),
          Extension('barpkg.bar', ['bar.c']),
          ],
      )
```

자세한 내용은 [setuptools 문서](https://setuptools.pypa.io/en/latest/setuptools.html)를 참고하세요
