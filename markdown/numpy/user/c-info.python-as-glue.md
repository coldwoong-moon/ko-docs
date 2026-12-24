<!-- 원문: https://numpy.org/doc/stable/user/c-info.python-as-glue.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Python을 접착제로 사용하기

경고

이 글은 2008년에 Travis E. Oliphant의 책 [Guide to NumPy](https://archive.org/details/NumPyBook) 원본의 일부로 작성되었으며 오래된 내용입니다.

모든 사람이 동의하는 대화보다

더 지루한 대화는 없습니다.

— *Michel de Montaigne*

덕트 테이프는 포스와 같습니다. 밝은 면과 어두운 면이 있고,

우주를 하나로 묶어 줍니다.

— *Carl Zwanzig*

많은 사람이 Python은 환상적인 접착제 언어라고 말하기를 좋아합니다. 이 장을 읽고 그 말이 사실이라고 확신하게 되기를 바랍니다. 과학 분야에서 Python을 처음 받아들인 사람들은 보통 슈퍼컴퓨터에서 실행되는 대규모 애플리케이션 코드를 이어 붙이는 데 Python을 사용한 사람들이었습니다. 셸 스크립트나 Perl보다 Python으로 코딩하는 것이 훨씬 좋았을 뿐만 아니라, Python을 쉽게 확장할 수 있어서 해결하려는 문제에 특별히 맞춘 새 클래스와 타입을 만드는 것도 비교적 쉬웠습니다. 이러한 초기 기여자들의 상호 작용에서 Numeric이 이 애플리케이션들 사이에 데이터를 전달하는 데 사용할 수 있는 배열 비슷한 객체로 등장했습니다.

Numeric이 성숙해져 NumPy로 발전하면서 사람들은 NumPy에서 직접 더 많은 코드를 작성할 수 있게 되었습니다. 이 코드는 운영 환경에서 사용하기에 충분히 빠른 경우가 많지만, 여전히 컴파일된 코드에 접근해야 할 때가 있습니다. 알고리즘에서 마지막 한 조각의 효율까지 끌어내기 위해서이거나, C/C++ 또는 Fortran으로 작성된 널리 사용 가능한 코드에 더 쉽게 접근하기 위해서입니다.

이 장에서는 다른 컴파일 언어로 작성된 코드에 접근하기 위한 많은 도구를 살펴봅니다. Python에서 다른 컴파일된 라이브러리를 호출하는 방법을 배울 수 있는 자료는 많이 있으며, 이 장의 목적은 전문가를 만드는 것이 아닙니다. 주된 목표는 더 알아보기 위해 무엇을 “구글링”해야 할지 알 수 있도록 몇 가지 가능성을 알려 주는 것입니다.

## Python에서 다른 컴파일된 라이브러리 호출하기

Python은 훌륭한 언어이고 코딩하기 즐겁지만, 동적인 특성으로 인해 생기는 오버헤드 때문에 일부 코드(*즉* for 루프 안의 원시 계산)는 정적 컴파일 언어로 작성된 동등한 코드보다 최대 10~100배 느릴 수 있습니다. 또한 계산 중에 임시 배열이 만들어지고 파괴되면서 메모리 사용량이 필요 이상으로 커질 수 있습니다. 많은 종류의 계산에서는 이러한 추가 속도 저하와 메모리 소비를 감당할 수 없는 경우가 많습니다(적어도 코드에서 시간이나 메모리가 중요한 부분에서는 그렇습니다). 따라서 가장 흔한 요구 중 하나는 Python 코드에서 빠른 기계어 루틴(예: C/C++ 또는 Fortran으로 컴파일된 것)을 호출하는 것입니다. 이것이 비교적 쉽다는 사실은 Python이 과학 및 공학 프로그래밍을 위한 매우 뛰어난 고수준 언어인 큰 이유입니다.

컴파일된 코드를 호출하는 기본 접근 방식은 두 가지입니다. 확장 모듈을 작성한 다음 import 명령으로 Python에 임포트하는 방법과, [ctypes](https://docs.python.org/3/library/ctypes.html) 모듈을 사용해 Python에서 직접 공유 라이브러리 서브루틴을 호출하는 방법입니다. 확장 모듈을 작성하는 것이 가장 흔한 방법입니다.

경고

Python에서 C 코드를 호출할 때 주의하지 않으면 Python이 충돌할 수 있습니다. 이 장의 어떤 접근 방식도 예외가 아닙니다. NumPy와 사용 중인 서드파티 라이브러리 양쪽이 데이터를 처리하는 방식에 대해 어느 정도 알아야 합니다.

## 직접 작성한 래퍼

확장 모듈은 [확장 모듈 작성하기](c-info.how-to-extend.md#writing-an-extension)에서 설명했습니다. 컴파일된 코드와 연결하는 가장 기본적인 방법은 확장 모듈을 작성하고 컴파일된 코드를 호출하는 모듈 메서드를 만드는 것입니다. 가독성을 높이려면 메서드에서 `PyArg_ParseTuple` 호출을 활용해 Python 객체와 C 데이터 타입 사이를 변환해야 합니다. 표준 C 데이터 타입에는 아마 이미 내장 변환기가 있을 것입니다. 다른 타입에는 직접 변환기를 작성하고 `"O&"` 형식 문자열을 사용해야 할 수 있습니다. 이 형식 문자열을 사용하면 Python 객체에서 필요한 C 구조체로 변환하는 데 사용할 함수를 지정할 수 있습니다.

적절한 C 구조체와 C 데이터 타입으로 변환을 수행한 다음 래퍼의 다음 단계는 기반 함수를 호출하는 것입니다. 기반 함수가 C나 C++로 되어 있다면 이는 간단합니다. 그러나 Fortran 코드를 호출하려면 사용 중인 컴파일러와 플랫폼에서 C/C++로부터 Fortran 서브루틴을 호출하는 방법을 잘 알고 있어야 합니다. 이는 플랫폼과 컴파일러에 따라 다소 다를 수 있지만(f2py가 Fortran 코드와의 연결을 훨씬 간단하게 만들어 주는 또 하나의 이유입니다), 일반적으로 이름에 밑줄을 붙이는 맹글링이 있고 모든 변수가 참조로 전달된다는(즉 모든 인수가 포인터라는) 사실이 관련됩니다.

직접 작성한 래퍼의 장점은 C 라이브러리가 사용되고 호출되는 방식을 완전히 제어할 수 있어 오버헤드가 최소인 가볍고 긴밀한 인터페이스를 만들 수 있다는 것입니다. 단점은 C 코드를 작성하고 디버그하고 유지 관리해야 한다는 것입니다. 다만 그 대부분은 다른 확장 모듈에서 “잘라내어 붙여 넣고 수정하는” 유서 깊은 기법으로 조정할 수 있습니다. 추가 C 코드를 호출하는 절차는 상당히 정형화되어 있으므로, 이 과정을 더 쉽게 하기 위한 코드 생성 절차가 개발되었습니다. 이러한 코드 생성 기법 중 하나는 NumPy와 함께 배포되며 Fortran 코드 및 (간단한) C 코드와 쉽게 통합할 수 있게 해 줍니다. 이 패키지인 f2py는 다음 절에서 간략히 다룹니다.

## F2PY

F2PY를 사용하면 Fortran 77/90/95 코드의 루틴과 연결되는 확장 모듈을 자동으로 만들 수 있습니다. F2PY는 Fortran 77/90/95 코드를 구문 분석하여 발견한 서브루틴의 Python 시그니처를 자동으로 생성할 수 있으며, 인터페이스 정의 파일을 만들어(또는 f2py가 생성한 파일을 수정하여) 서브루틴이 Python과 연결되는 방식을 안내할 수도 있습니다.

자세한 정보와 예제는 [F2PY 문서](https://numpy.org/doc/2.5/f2py/index.html#f2py "(numpyref에서)")를 참고하세요.

컴파일된 코드를 연결하는 f2py 방식은 현재 가장 정교하고 통합된 접근 방식입니다. Python과 컴파일된 코드를 깔끔하게 분리하면서도 확장 모듈을 별도로 배포할 수 있게 해 줍니다. 유일한 단점은 사용자가 코드를 설치하려면 Fortran 컴파일러가 있어야 한다는 것입니다. 그러나 무료 컴파일러인 g77, gfortran, g95와 고품질 상용 컴파일러가 있으므로 이 제한은 특별히 부담스럽지 않습니다. 저희 의견으로는 Fortran은 여전히 과학 계산을 위한 빠르고 명확한 코드를 작성하는 가장 쉬운 방법입니다. 복소수와 다차원 인덱싱을 가장 직관적인 방식으로 처리합니다. 그러나 일부 Fortran 컴파일러는 직접 잘 작성한 C 코드만큼 코드를 최적화하지 못한다는 점에 유의하세요.

## Cython

[Cython](https://cython.org) 은 속도를 위해 (선택적) 정적 타이핑을 추가하고 모듈에 C나 C++ 코드를 섞을 수 있게 해 주는 Python 방언의 컴파일러입니다. Python 코드에서 컴파일하고 임포트할 수 있는 C 또는 C++ 확장을 만들어 냅니다.

직접 작성한 알고리즘 코드도 꽤 많이 포함할 확장 모듈을 작성한다면 Cython이 잘 맞습니다. Cython의 기능 중에는 다차원 배열을 쉽고 빠르게 다루는 능력이 있습니다.

Cython은 확장 모듈 생성기일 뿐이라는 점에 유의하세요. f2py와 달리 확장 모듈을 컴파일하고 링크하는 자동 기능은 포함하지 않습니다. 그러나 많은 Python 빌드 도구가 Cython을 지원합니다.

다음은 Cython 확장을 포함하는 Python 프로젝트를 설정하는 방법의 예입니다. 이 예는 [meson-python Python 빌드 백엔드](https://mesonbuild.com/meson-python/) 와 [meson 빌드 시스템](https://mesonbuild.com) 을 사용합니다. 이는 NumPy 자체가 사용하는 것과 같은 빌드 시스템입니다.

먼저 `my_extension.pyx`라는 이름의 파일을 만듭니다.

```cython
cimport numpy as np

def say_hello():
    print("Hello!")
```

이 파일은 다음 내용을 담은 `__init__.py` 파일 옆에 있습니다.

```python
from .my_extension import say_hello
```

이제 빌드 시스템을 설정하기 위해 파일 두 개를 더 만들어야 합니다. 먼저 `meson.build` 파일입니다.

```meson
project(
   'module_with_extension',
   'c', 'cython',
   version: '0.0.1',
   license: 'MIT',
)

cython = find_program('cython')
py = import('python').find_installation(pure: false)

numpy_nodepr_api = ['-DNPY_NO_DEPRECATED_API=NPY_2_0_API_VERSION']

np_dep = declare_dependency(dependencies: dependency('numpy'),
                            compile_args: numpy_nodepr_api)

py.extension_module(
  'my_extension',
  'my_extension.pyx',
  dependencies: [np_dep],
  install: true,
  subdir: 'my_module_with_extension',
)

py.install_sources(
  '__init__.py',
  subdir: 'my_module_with_extension',
)
```

그리고 다음 내용을 담은 `pyproject.toml` 파일입니다.

```toml
[build-system]
build-backend = "mesonpy"
requires = [
    "meson-python",
    "Cython>=3.0.0",
    "numpy",
]

[project]
name = "my_module_with_extension"
version = "0.0.1"
license = "MIT"
dependencies = ["numpy"]
```

그러면 다음 명령을 실행해 빌드하고 설치한 뒤, 확장에 정의된 함수를 Python에서 호출할 수 있어야 합니다.

```bash
$ pip install .
$ python -c "from my_module_with_extension import say_hello; say_hello()"
"Hello!"
```

Meson 구성에 NumPy 의존성을 추가하는 것은 확장 모듈에서 `cimport numpy`를 통해 NumPy C API를 사용하는 경우에만 필요합니다(여기서는 이를 위해 Cython을 사용한다고 가정합니다). Cython을 단지 표준 Python 모듈을 컴파일하는 데 사용한다면, 보통 동등한 Python 모듈보다 조금 더 빠르게 실행되는 C 확장 모듈을 얻게 됩니다. `cdef` 키워드로 C 변수를 정적으로 정의하면 속도를 더 높일 수 있습니다.

더 복잡한 확장을 빌드하는 방법에 대한 자세한 내용은 meson과 meson-python 문서를 참고하세요.

앞에서 본 두 예제를 Cython으로 어떻게 구현할 수 있는지 살펴보겠습니다.

### Cython으로 구현한 복소수 덧셈

다음은 앞에서 f2py를 사용해 구현한 복소수 덧셈 함수를 구현하는, `add.pyx`라는 이름의 Cython 모듈의 일부입니다.

```cython
cimport cython
cimport numpy as np
import numpy as np

# We need to initialize NumPy.
np.import_array()

#@cython.boundscheck(False)
def zadd(in1, in2):
    cdef double complex[:] a = in1.ravel()
    cdef double complex[:] b = in2.ravel()

    out = np.empty(a.shape[0], np.complex64)
    cdef double complex[:] c = out.ravel()

    for i in range(c.shape[0]):
        c[i].real = a[i].real + b[i].real
        c[i].imag = a[i].imag + b[i].imag

    return out
```

이 모듈은 `cimport` 문을 사용해 Cython과 함께 제공되는 `numpy.pxd` 헤더에서 정의를 불러오는 방법을 보여 줍니다. NumPy가 두 번 임포트되는 것처럼 보이지만, `cimport`는 NumPy C-API를 사용할 수 있게 할 뿐이고, 일반 `import`는 런타임에 Python 방식의 임포트를 일으켜 익숙한 NumPy Python API를 호출할 수 있게 합니다.

이 예제는 Cython의 “타입 지정 메모리 뷰(typed memoryview)”도 보여 줍니다. 이는 자신의 범위를 아는, 형상과 스트라이드를 가진 배열이라는 점에서(단순한 포인터로 주소를 지정하는 C 배열과 달리) C 수준의 NumPy 배열과 같습니다. 구문 `double complex[:]`은 임의의 스트라이드를 가진 double의 1차원 배열(벡터)을 나타냅니다. int의 연속적인 배열은 `int[::1]`이고, float의 행렬은 `float[:, :]`입니다.

주석으로 표시된 것은 `cython.boundscheck` 데코레이터로, 메모리 뷰 접근에 대한 경계 검사를 함수별로 켜거나 끕니다. 이를 사용하면 안전성을 희생하는 대신(또는 루프에 들어가기 전에 수동으로 검사하는 대신) 코드를 더 빠르게 할 수 있습니다.

뷰 구문을 제외하면 이 함수는 Python 프로그래머가 바로 읽을 수 있습니다. 변수 `i`의 정적 타이핑은 암시적입니다. 뷰 구문 대신 Cython의 특수한 NumPy 배열 구문을 사용할 수도 있었지만 뷰 구문이 권장됩니다.

### Cython으로 구현한 이미지 필터

Fortran을 사용해 만든 2차원 예제는 Cython으로도 마찬가지로 쉽게 작성할 수 있습니다.

```cython
cimport numpy as np
import numpy as np

np.import_array()

def filter(img):
    cdef double[:, :] a = np.asarray(img, dtype=np.double)
    out = np.zeros(img.shape, dtype=np.double)
    cdef double[:, ::1] b = out

    cdef np.npy_intp i, j

    for i in range(1, a.shape[0] - 1):
        for j in range(1, a.shape[1] - 1):
            b[i, j] = (a[i, j]
                       + .5 * (  a[i-1, j] + a[i+1, j]
                               + a[i, j-1] + a[i, j+1])
                       + .25 * (  a[i-1, j-1] + a[i-1, j+1]
                                + a[i+1, j-1] + a[i+1, j+1]))

    return out
```

이 2차원 평균 필터는 루프가 C에 있고 포인터 계산이 필요한 만큼만 수행되므로 빠르게 실행됩니다. 위 코드를 `image` 모듈로 컴파일하면, 다음과 같이 이 코드를 사용해 2차원 이미지 `img`를 매우 빠르게 필터링할 수 있습니다.

```python
import image
out = image.filter(img)
```

코드와 관련하여 두 가지를 주목할 만합니다. 첫째, 메모리 뷰를 Python으로 반환하는 것은 불가능합니다. 대신 NumPy 배열 `out`을 먼저 만든 다음 이 배열에 대한 뷰 `b`를 계산에 사용합니다. 둘째, 뷰 `b`의 타입은 `double[:, ::1]`입니다. 이는 행이 연속적인 2차원 배열, 즉 C 행렬 순서를 뜻합니다. 순서를 명시적으로 지정하면 스트라이드 계산을 건너뛸 수 있으므로 일부 알고리즘이 빨라질 수 있습니다.

### 결론

Cython은 Scipy, Pandas, SAGE, scikit-image, scikit-learn을 비롯한 여러 과학 Python 라이브러리와 XML 처리 라이브러리 LXML이 선택한 확장 메커니즘입니다. 언어와 컴파일러가 잘 유지 관리되고 있습니다.

Cython 사용에는 몇 가지 단점이 있습니다.

1. 사용자 정의 알고리즘을 코딩할 때, 그리고 때로는 기존 C 라이브러리를 래핑할 때 C에 어느 정도 익숙해야 합니다. 특히 C 메모리 관리(`malloc`과 관련 함수)를 사용할 때는 메모리 누수를 만들기 쉽습니다. 그러나 이름을 `.pyx`로 바꾼 Python 모듈을 컴파일하기만 해도 이미 빨라질 수 있고, 몇 가지 타입 선언을 추가하면 일부 코드에서 극적인 속도 향상을 얻을 수 있습니다.
2. Python과 C의 깔끔한 분리를 잃기 쉬우며, 이는 C 코드를 Python과 관련 없는 다른 프로젝트에 재사용하기 어렵게 만듭니다.
3. Cython이 생성한 C 코드는 읽고 수정하기 어렵습니다(그리고 보통 성가시지만 해롭지 않은 경고와 함께 컴파일됩니다).

Cython으로 생성한 확장 모듈의 큰 장점 하나는 배포하기 쉽다는 것입니다. 요약하면 Cython은 C 코드를 이어 붙이거나 확장 모듈을 빠르게 생성하는 데 매우 유능한 도구이며 간과해서는 안 됩니다. 특히 C나 Fortran 코드를 작성할 수 없거나 작성하지 않으려는 사람들에게 유용합니다.

## ctypes

[ctypes](https://docs.python.org/3/library/ctypes.html) 는 표준 라이브러리에 포함된 Python 확장 모듈로, 공유 라이브러리의 임의의 함수를 Python에서 직접 호출할 수 있게 해 줍니다. 이 접근 방식을 사용하면 Python에서 C 코드와 직접 연결할 수 있습니다. 이로써 Python에서 엄청나게 많은 라이브러리를 사용할 수 있게 됩니다. 그러나 단점은 매개변수에 대한 타입 검사나 경계 검사가 거의 이루어지지 않기 때문에 (C에서 일어날 수 있는 것과 마찬가지로) 코딩 실수가 아주 쉽게 보기 싫은 프로그램 충돌로 이어질 수 있다는 것입니다. 배열 데이터를 원시 메모리 위치에 대한 포인터로 전달할 때 특히 그렇습니다. 이 경우 서브루틴이 실제 배열 영역 밖의 메모리에 접근하지 않게 할 책임은 사용자에게 있습니다. 그러나 조금 위험하게 사는 것이 괜찮다면 ctypes는 대규모 공유 라이브러리를 빠르게 활용하는(또는 자신의 공유 라이브러리에 확장 기능을 작성하는) 효과적인 도구가 될 수 있습니다.

ctypes 접근 방식은 컴파일된 코드에 대한 원시 인터페이스를 노출하므로 사용자의 실수에 항상 관대하지는 않습니다. ctypes 모듈을 견고하게 사용하려면 보통 기반 서브루틴에 전달되는 객체의 데이터 타입과 배열 경계를 검사하기 위한 Python 코드 계층을 추가해야 합니다. 이 추가 검사 계층은 (ctypes 자체가 수행하는 ctypes 객체에서 C 데이터 타입으로의 변환은 말할 것도 없고) 인터페이스를 직접 작성한 확장 모듈 인터페이스보다 느리게 만듭니다. 그러나 호출되는 C 루틴이 상당한 양의 작업을 한다면 이 오버헤드는 무시할 만합니다. C 실력은 약하지만 훌륭한 Python 프로그래머라면, ctypes는 컴파일된 코드의 (공유) 라이브러리에 대한 유용한 인터페이스를 작성하는 쉬운 방법입니다.

ctypes를 사용하려면 다음을 해야 합니다.

1. 공유 라이브러리를 준비합니다.
2. 공유 라이브러리를 불러옵니다.
3. Python 객체를 ctypes가 이해하는 인수로 변환합니다.
4. ctypes 인수로 라이브러리의 함수를 호출합니다.

### 공유 라이브러리 준비하기

ctypes와 함께 사용할 수 있는 공유 라이브러리에는 플랫폼별 요구 사항이 여럿 있습니다. 이 가이드는 시스템에서 공유 라이브러리를 만드는 데 어느 정도 익숙하다고(또는 단순히 사용할 수 있는 공유 라이브러리가 있다고) 가정합니다. 기억해야 할 사항은 다음과 같습니다.

- 공유 라이브러리는 특별한 방식으로 컴파일해야 합니다(*예:* gcc에서 `-shared` 플래그 사용).
- 일부 플랫폼(*예:* Windows)에서는 공유 라이브러리에 내보낼 함수를 지정하는 .def 파일이 필요합니다. 예를 들어 mylib.def 파일에는 다음 내용이 있을 수 있습니다:

  ```python
  LIBRARY mylib.dll
  EXPORTS
  cool_function1
  cool_function2
  ```

  또는 함수의 C 정의에 저장 클래스 지정자 `__declspec(dllexport)`를 사용하여 이 `.def` 파일이 필요 없게 할 수도 있습니다.

Python distutils에는 표준 공유 라이브러리를 크로스 플랫폼 방식으로 만드는 표준적인 방법이 없습니다(확장 모듈은 Python이 이해하는 “특수한” 공유 라이브러리입니다). 따라서 이 책을 쓰는 시점에서 ctypes의 큰 단점은, ctypes를 사용하며 사용자의 시스템에서 공유 라이브러리로 컴파일해야 하는 자체 코드를 포함하는 Python 확장을 크로스 플랫폼 방식으로 배포하기 어렵다는 것입니다.

### 공유 라이브러리 불러오기

공유 라이브러리를 불러오는 간단하면서도 견고한 방법은 절대 경로 이름을 얻고 ctypes의 cdll 객체를 사용해 불러오는 것입니다.

```python
lib = ctypes.cdll[<full_path_name>]
```

그러나 Windows에서 `cdll` 메서드의 어트리뷰트에 접근하면 현재 디렉터리나 PATH에서 발견된 그 이름의 첫 번째 DLL을 불러옵니다. 공유 라이브러리의 확장자가 다양하므로, 크로스 플랫폼 작업에서 절대 경로 이름으로 불러오려면 약간의 요령이 필요합니다. 불러올 라이브러리를 찾는 과정을 단순화할 수 있는 `ctypes.util.find_library` 유틸리티가 있지만 완벽하지는 않습니다. 문제를 더 복잡하게 하는 것은 플랫폼마다 공유 라이브러리가 사용하는 기본 확장자가 다르다는 점입니다(예: Windows는 .dll, Linux는 .so, Mac OS X는 .dylib). 여러 플랫폼에서 동작해야 하는 코드를 ctypes로 래핑한다면 이 점도 고려해야 합니다.

NumPy는 `ctypeslib.load_library` (name, path)라는 편의 함수를 제공합니다. 이 함수는 공유 라이브러리의 이름(‘lib’ 같은 접두사는 포함하지만 확장자는 제외)과 공유 라이브러리를 찾을 수 있는 경로를 받습니다. ctypes 라이브러리 객체를 반환하며, 라이브러리를 찾을 수 없으면 `OSError`가, ctypes 모듈을 사용할 수 없으면 `ImportError`가 발생합니다. (Windows 사용자: `load_library`로 불러온 ctypes 라이브러리 객체는 항상 cdecl 호출 규약을 가정하여 불러옵니다. 다른 호출 규약으로 라이브러리를 불러오는 방법은 ctypes 문서의 `ctypes.windll` 및/또는 `ctypes.oledll`을 참고하세요).

공유 라이브러리의 함수는 (`ctypeslib.load_library`가 반환한) ctypes 라이브러리 객체의 어트리뷰트로, 또는 `lib['func_name']` 구문을 사용해 항목으로 사용할 수 있습니다. 함수 이름을 가져오는 후자의 방법은 함수 이름에 Python 변수 이름에 허용되지 않는 문자가 포함된 경우에 특히 유용합니다.

### 인수 변환하기

Python int/long, 문자열, unicode 객체는 필요에 따라 동등한 ctypes 인수로 자동 변환됩니다. None 객체도 NULL 포인터로 자동 변환됩니다. 다른 모든 Python 객체는 ctypes 고유의 타입으로 변환해야 합니다. ctypes가 다른 객체와 통합될 수 있도록 이 제한을 우회하는 방법은 두 가지입니다.

1. 함수 객체의 argtypes 어트리뷰트를 설정하지 않고, 전달하려는 객체에 `_as_parameter_` 메서드를 정의합니다. `_as_parameter_` 메서드는 함수에 직접 전달될 Python int를 반환해야 합니다.
2. argtypes 어트리뷰트를 리스트로 설정합니다. 리스트의 항목은 from_param이라는 이름의 클래스 메서드를 가진 객체로, 이 메서드는 전달하려는 객체를 ctypes가 이해할 수 있는 객체(int/long, 문자열, unicode 또는 `_as_parameter_` 어트리뷰트를 가진 객체)로 변환하는 방법을 알고 있습니다.

NumPy는 두 방법을 모두 사용하지만 더 안전할 수 있는 두 번째 방법을 선호합니다. ndarray의 ctypes 어트리뷰트는 `_as_parameter_` 어트리뷰트를 가진 객체를 반환하며, 이 어트리뷰트는 연결된 ndarray의 주소를 나타내는 정수를 반환합니다. 따라서 ndarray의 데이터에 대한 포인터를 기대하는 함수에 이 ctypes 어트리뷰트 객체를 직접 전달할 수 있습니다. 호출자는 ndarray 객체의 타입과 형상이 올바르고 올바른 플래그가 설정되어 있는지 확인해야 합니다. 그렇지 않고 부적절한 배열의 데이터 포인터를 전달하면 고약한 충돌이 일어날 위험이 있습니다.

두 번째 방법을 구현하기 위해 NumPy는 [`numpy.ctypeslib`](https://numpy.org/doc/2.5/reference/routines.ctypeslib.html#module-numpy.ctypeslib "(numpyref에서)") 모듈에서 클래스 팩토리 함수 [`ndpointer`](#ndpointer "ndpointer")를 제공합니다. 이 클래스 팩토리 함수는 ctypes 함수의 argtypes 어트리뷰트 항목에 넣을 수 있는 적절한 클래스를 만듭니다. 이 클래스에는 from_param 메서드가 있으며, ctypes는 이 메서드를 사용해 함수에 전달된 모든 ndarray를 ctypes가 인식하는 객체로 변환합니다. 이 과정에서 변환은 사용자가 [`ndpointer`](#ndpointer "ndpointer") 호출에서 지정한 ndarray의 모든 특성을 검사합니다. 검사할 수 있는 ndarray의 측면에는 전달된 배열의 데이터 타입, 차원 수, 형상 및/또는 플래그 상태가 포함됩니다. from_param 메서드의 반환값은 배열의 ctypes 어트리뷰트이며, (배열 데이터 영역을 가리키는 `_as_parameter_` 어트리뷰트를 포함하므로) ctypes가 직접 사용할 수 있습니다.

ndarray의 ctypes 어트리뷰트에는 배열에 대한 추가 정보를 ctypes 함수에 전달할 때 편리할 수 있는 추가 어트리뷰트도 있습니다. **data**, **shape**, **strides** 어트리뷰트는 배열의 데이터 영역, 형상, 스트라이드에 해당하는 ctypes 호환 타입을 제공할 수 있습니다. data 어트리뷰트는 데이터 영역에 대한 포인터를 나타내는 `c_void_p`를 반환합니다. shape와 strides 어트리뷰트는 각각 ctypes 정수의 배열(또는 0차원 배열이면 NULL 포인터를 나타내는 None)을 반환합니다. 이 배열의 기본 ctype은 플랫폼의 포인터와 크기가 같은 ctype 정수입니다. `data_as({ctype})`, `shape_as(<base ctype>)`, `strides_as(<base ctype>)` 메서드도 있습니다. 이들은 데이터를 원하는 ctype 객체로 반환하고, shape/strides 배열을 원하는 기반 기본 타입을 사용해 반환합니다. 편의를 위해 `ctypeslib` 모듈에는 플랫폼의 `c_void_p`와 크기가 같은 ctypes 정수 데이터 타입 `c_intp`도 있습니다(ctypes가 설치되어 있지 않으면 값은 None입니다).

### 함수 호출하기

함수는 불러온 공유 라이브러리의 어트리뷰트나 항목으로 접근합니다. 따라서 `./mylib.so`에 `cool_function1`이라는 함수가 있으면 다음 중 하나로 접근할 수 있습니다.

```python
lib = numpy.ctypeslib.load_library('mylib','.')
func1 = lib.cool_function1  # or equivalently
func1 = lib['cool_function1']
```

ctypes에서 함수의 반환값은 기본적으로 ‘int’로 설정됩니다. 이 동작은 함수의 restype 어트리뷰트를 설정하여 바꿀 수 있습니다. 함수에 반환값이 없으면(‘void’) restype에 None을 사용하세요.

```python
func1.restype = None
```

앞에서 설명했듯이 함수를 호출할 때 ctypes가 입력 인수의 타입을 검사하도록 함수의 argtypes 어트리뷰트를 설정할 수도 있습니다. [`ndpointer`](#ndpointer "ndpointer") 팩토리 함수를 사용해 새 함수의 데이터 타입, 형상, 플래그를 검사하는 바로 쓸 수 있는 클래스를 생성하세요. [`ndpointer`](#ndpointer "ndpointer") 함수의 시그니처는 다음과 같습니다.

**ndpointer(*dtype=None*, *ndim=None*, *shape=None*, *flags=None*)**
  값이 `None`인 키워드 인수는 검사하지 않습니다. 키워드를 지정하면 ctypes 호환 객체로 변환할 때 ndarray의 해당 측면을 반드시 검사합니다. dtype 키워드는 데이터 타입 객체로 이해되는 모든 객체일 수 있습니다. ndim 키워드는 정수여야 하고, shape 키워드는 정수이거나 정수의 시퀀스여야 합니다. flags 키워드는 전달되는 모든 배열에 필요한 최소한의 플래그를 지정합니다. 이는 쉼표로 구분한 요구 사항의 문자열, 요구 사항 비트를 OR 연산한 정수, 또는 필요한 요구 사항을 갖춘 배열의 flags 어트리뷰트가 반환한 플래그 객체로 지정할 수 있습니다.

argtypes 메서드에 ndpointer 클래스를 사용하면 ctypes와 ndarray의 데이터 영역을 사용해 C 함수를 호출하는 것이 훨씬 안전해질 수 있습니다. 그래도 함수를 사용자 친화적으로 만들기 위해(일부 명백한 인수를 숨기고 일부 인수를 출력 인수로 만들기 위해) 추가 Python 래퍼로 감싸고 싶을 수 있습니다. 이 과정에서 주어진 입력으로부터 올바른 종류의 배열을 반환하는 데 NumPy의 `requires` 함수가 유용할 수 있습니다.

### 전체 예제

이 예제에서는 앞에서 다른 접근 방식으로 구현한 덧셈 함수와 필터 함수를 ctypes로 구현하는 방법을 보여 줍니다. 먼저 알고리즘을 구현하는 C 코드에는 함수 `zadd`, `dadd`, `sadd`, `cadd`, `dfilter2d`가 있습니다. `zadd` 함수는 다음과 같습니다.

```c
/* Add arrays of contiguous data */
typedef struct {double real; double imag;} cdouble;
typedef struct {float real; float imag;} cfloat;
void zadd(cdouble *a, cdouble *b, cdouble *c, long n)
{
    while (n--) {
        c->real = a->real + b->real;
        c->imag = a->imag + b->imag;
        a++; b++; c++;
    }
}
```

각각 복소수 float, double, float 데이터 타입을 처리하는 `cadd`, `dadd`, `sadd`의 코드도 비슷합니다.

```c
void cadd(cfloat *a, cfloat *b, cfloat *c, long n)
{
        while (n--) {
                c->real = a->real + b->real;
                c->imag = a->imag + b->imag;
                a++; b++; c++;
        }
}
void dadd(double *a, double *b, double *c, long n)
{
        while (n--) {
                *c++ = *a++ + *b++;
        }
}
void sadd(float *a, float *b, float *c, long n)
{
        while (n--) {
                *c++ = *a++ + *b++;
        }
}
```

`code.c` 파일에는 함수 `dfilter2d`도 있습니다.

```c
/*
 * Assumes b is contiguous and has strides that are multiples of
 * sizeof(double)
 */
void
dfilter2d(double *a, double *b, ssize_t *astrides, ssize_t *dims)
{
    ssize_t i, j, M, N, S0, S1;
    ssize_t r, c, rm1, rp1, cp1, cm1;

    M = dims[0]; N = dims[1];
    S0 = astrides[0]/sizeof(double);
    S1 = astrides[1]/sizeof(double);
    for (i = 1; i < M - 1; i++) {
        r = i*S0;
        rp1 = r + S0;
        rm1 = r - S0;
        for (j = 1; j < N - 1; j++) {
            c = j*S1;
            cp1 = j + S1;
            cm1 = j - S1;
            b[i*N + j] = a[r + c] +
                (a[rp1 + c] + a[rm1 + c] +
                 a[r + cp1] + a[r + cm1])*0.5 +
                (a[rp1 + cp1] + a[rp1 + cm1] +
                 a[rm1 + cp1] + a[rm1 + cp1])*0.25;
        }
    }
}
```

이 코드가 동등한 Fortran 코드에 비해 가질 수 있는 장점은 임의의 스트라이드를 가진(즉 연속적이지 않은) 배열을 받으며, 컴파일러의 최적화 능력에 따라 더 빠르게 실행될 수도 있다는 것입니다. 그러나 `filter.f`의 단순한 코드보다 분명히 더 복잡합니다. 이 코드는 공유 라이브러리로 컴파일해야 합니다. 제 Linux 시스템에서는 다음과 같이 합니다:

```python
gcc -o code.so -shared code.c
```

이렇게 하면 현재 디렉터리에 code.so라는 이름의 공유 라이브러리가 만들어집니다. Windows에서는 각 함수 정의 앞줄의 void 앞에 `__declspec(dllexport)`를 추가하거나, 내보낼 함수의 이름을 나열한 `code.def` 파일을 작성하는 것을 잊지 마세요.

이 공유 라이브러리에 대한 적절한 Python 인터페이스를 만들어야 합니다. 이를 위해 맨 위에 다음 줄이 있는 interface.py라는 이름의 파일을 만듭니다.

```python
__all__ = ['add', 'filter2d']

import numpy as np
import os

_path = os.path.dirname('__file__')
lib = np.ctypeslib.load_library('code', _path)
_typedict = {'zadd' : complex, 'sadd' : np.single,
             'cadd' : np.csingle, 'dadd' : float}
for name in _typedict.keys():
    val = getattr(lib, name)
    val.restype = None
    _type = _typedict[name]
    val.argtypes = [np.ctypeslib.ndpointer(_type,
                      flags='aligned, contiguous'),
                    np.ctypeslib.ndpointer(_type,
                      flags='aligned, contiguous'),
                    np.ctypeslib.ndpointer(_type,
                      flags='aligned, contiguous,'\
                            'writeable'),
                    np.ctypeslib.c_intp]
```

이 코드는 이 파일과 같은 경로에 있는 `code.{ext}`라는 이름의 공유 라이브러리를 불러옵니다. 그런 다음 라이브러리에 포함된 함수에 void 반환 타입을 추가합니다. 또한 처음 세 인수로 ndarray를, 네 번째 인수로 정수(플랫폼의 포인터를 담기에 충분히 큰 것)를 전달할 수 있도록 라이브러리의 함수에 인수 검사를 추가합니다.

필터링 함수의 설정도 비슷하며, 처음 두 인수로 ndarray 인수를, 마지막 두 인수로 정수(ndarray의 스트라이드와 형상을 처리하기에 충분히 큰 것)에 대한 포인터를 사용해 필터링 함수를 호출할 수 있게 합니다.

```python
lib.dfilter2d.restype=None
lib.dfilter2d.argtypes = [np.ctypeslib.ndpointer(float, ndim=2,
                                       flags='aligned'),
                          np.ctypeslib.ndpointer(float, ndim=2,
                                 flags='aligned, contiguous,'\
                                       'writeable'),
                          ctypes.POINTER(np.ctypeslib.c_intp),
                          ctypes.POINTER(np.ctypeslib.c_intp)]
```

다음으로 데이터 타입에 따라 공유 라이브러리에서 어떤 덧셈 함수를 호출할지 선택하는 간단한 선택 함수를 정의합니다.

```python
def select(dtype):
    if dtype.char in ['?bBhHf']:
        return lib.sadd, single
    elif dtype.char in ['F']:
        return lib.cadd, csingle
    elif dtype.char in ['DG']:
        return lib.zadd, complex
    else:
        return lib.dadd, float
    return func, ntype
```

마지막으로 인터페이스가 내보낼 두 함수는 다음과 같이 간단히 작성할 수 있습니다.

```python
def add(a, b):
    requires = ['CONTIGUOUS', 'ALIGNED']
    a = np.asanyarray(a)
    func, dtype = select(a.dtype)
    a = np.require(a, dtype, requires)
    b = np.require(b, dtype, requires)
    c = np.empty_like(a)
    func(a,b,c,a.size)
    return c
```

그리고 다음과 같습니다.

```python
def filter2d(a):
    a = np.require(a, float, ['ALIGNED'])
    b = np.zeros_like(a)
    lib.dfilter2d(a, b, a.ctypes.strides, a.ctypes.shape)
    return b
```

### 결론

ctypes를 사용하는 것은 Python을 임의의 C 코드와 연결하는 강력한 방법입니다. Python 확장에서의 장점은 다음과 같습니다.

- C 코드와 Python 코드의 깔끔한 분리
- Python과 C 외에 새 구문을 배울 필요가 없음
- C 코드를 재사용할 수 있음
- 다른 목적으로 작성된 공유 라이브러리의 기능을 간단한 Python 래퍼와 라이브러리 검색으로 얻을 수 있음
- ctypes 어트리뷰트를 통한 NumPy와의 쉬운 통합
- ndpointer 클래스 팩토리를 사용한 완전한 인수 검사

단점은 다음과 같습니다.

- distutils에 공유 라이브러리 빌드 지원이 부족하여 ctypes로 만든 확장 모듈을 배포하기 어렵습니다.
- 코드의 공유 라이브러리가 있어야 합니다(정적 라이브러리는 안 됩니다).
- C++ 코드와 C++의 서로 다른 라이브러리 호출 규약에 대한 지원이 거의 없습니다. ctypes와 함께 사용하려면 아마 C++ 코드를 감싸는 C 래퍼가 필요할 것입니다(또는 그냥 Boost.Python을 대신 사용하세요).

ctypes로 만든 확장 모듈은 배포하기 어려우므로, 패키지를 만들기 위해 Python을 확장하는 가장 쉬운 방법은 여전히 f2py와 Cython입니다. 그러나 ctypes도 일부 경우에는 유용한 대안입니다. 이에 따라 ctypes에 더 많은 기능이 추가되어, Python을 확장하고 ctypes를 사용하는 확장을 배포하는 어려움이 사라질 것입니다.

## 유용할 수 있는 추가 도구

이 도구들은 Python을 사용하는 다른 사람들이 유용하다고 여긴 것이어서 여기에 포함했습니다. 이들을 따로 설명하는 이유는, 지금은 f2py, Cython 또는 ctypes가 처리하는 일을 하는 더 오래된 방법이거나(SWIG, PyFort) 적절한 문서가 부족하기(SIP, Boost) 때문입니다. 가장 관련 있는 것은 Google이나 다른 검색 엔진으로 찾을 수 있고 여기에 제공하는 링크는 금방 낡을 것이므로, 이 방법들에 대한 링크는 포함하지 않았습니다. 이 목록에 포함되었다고 해서 그 패키지가 주목할 가치가 있다는 뜻이라고 가정하지 마세요. 이 패키지들에 대한 정보를 여기에 모은 것은 많은 사람이 유용하다고 여겼고, 코드를 쉽게 통합하는 문제를 해결하는 데 가능한 한 많은 선택지를 제공하고 싶기 때문입니다.

### SWIG

Simplified Wrapper and Interface Generator(SWIG)는 C/C++ 라이브러리를 매우 다양한 다른 언어로 래핑하는, 오래되고 상당히 안정적인 방법입니다. NumPy 배열을 특별히 이해하지는 못하지만 타입맵(typemap)을 사용하면 NumPy와 함께 사용할 수 있습니다. numpy/tools/swig 디렉터리의 numpy.i 아래에 몇 가지 샘플 타입맵과 이를 사용하는 예제 모듈이 있습니다. SWIG는 C/C++ 라이브러리의 헤더를 (거의) 구문 분석하고 인터페이스를 자동으로 생성할 수 있으므로 대규모 C/C++ 라이브러리를 래핑하는 데 뛰어납니다. 기술적으로는 인터페이스를 정의하는 `.i` 파일을 생성해야 합니다. 그러나 이 `.i` 파일은 헤더 자체의 일부일 수 있는 경우가 많습니다. 인터페이스는 매우 유용해지려면 보통 약간의 조정이 필요합니다. Python에 더 초점을 맞춘 다른 방법들이 등장했음에도, C/C++ 헤더를 구문 분석하고 인터페이스를 자동 생성하는 이 능력 덕분에 SWIG는 여전히 C/C++의 기능을 Python에 추가하는 유용한 접근 방식입니다. SWIG는 실제로 여러 언어의 확장을 대상으로 할 수 있지만, 타입맵은 보통 언어별로 달라야 합니다. 그럼에도 Python 전용 타입맵을 수정하면 SWIG를 사용해 Perl, Tcl, Ruby 같은 다른 언어와 라이브러리를 연결할 수 있습니다.

SWIG에 대한 제 경험은 비교적 사용하기 쉽고 상당히 강력하다는 점에서 대체로 긍정적이었습니다. C 확장 작성에 더 능숙해지기 전에는 자주 사용했습니다. 그러나 SWIG로 사용자 정의 인터페이스를 작성하는 것은 번거로운 경우가 많습니다. Python 전용이 아니며 C와 비슷한 구문으로 작성되는 타입맵 개념을 사용해야 하기 때문입니다. 따라서 다른 접착 전략이 선호되며, SWIG는 아마도 매우 큰 C/C++ 라이브러리를 래핑할 때만 고려하게 될 것입니다. 그럼에도 SWIG를 꽤 만족스럽게 사용하는 사람들도 있습니다.

### SIP

SIP는 C/C++ 라이브러리를 래핑하는 또 다른 도구로, Python 전용이며 C++를 매우 잘 지원하는 것으로 보입니다. Riverbank Computing이 QT 라이브러리의 Python 바인딩을 만들기 위해 SIP를 개발했습니다. 바인딩을 생성하려면 인터페이스 파일을 작성해야 하지만, 인터페이스 파일은 C/C++ 헤더 파일과 매우 비슷하게 생겼습니다. SIP는 완전한 C++ 구문 분석기는 아니지만, 상당히 많은 C++ 구문과 Python 바인딩이 이루어지는 방식을 수정할 수 있게 해 주는 자체 특수 지시문을 이해합니다. 또한 사용자가 Python 타입과 C/C++ 구조체 및 클래스 사이의 매핑을 정의할 수 있게 해 줍니다.

### Boost Python

Boost는 C++ 라이브러리의 저장소이며, Boost.Python은 그 라이브러리 중 하나로 C++ 클래스와 함수를 Python에 바인딩하기 위한 간결한 인터페이스를 제공합니다. Boost.Python 접근 방식의 놀라운 점은 새 구문을 도입하지 않고 전적으로 순수 C++에서 동작한다는 것입니다. 많은 C++ 사용자가 Boost.Python을 사용하면 두 세계의 장점을 매끄럽게 결합할 수 있다고 말합니다. 단순한 C 서브루틴을 래핑하는 데 Boost를 사용하는 것은 보통 과합니다. 주된 목적은 C++ 클래스를 Python에서 사용할 수 있게 하는 것입니다. 따라서 Python에 깔끔하게 통합해야 하는 C++ 클래스들이 있다면 Boost.Python을 배우고 사용하는 것을 고려하세요.

### Pyfort

Pyfort는 Fortran 코드와 Fortran과 비슷한 C 코드를 Python으로 래핑하는 좋은 도구로, Numeric 배열을 지원합니다. 저명한 컴퓨터 과학자이자 Numeric의 최초 유지 관리자(현재는 은퇴)인 Paul Dubois가 작성했습니다. 누군가가 이제 Fortran 또는 C 방식의 연속 배열을 지원하는 NumPy 배열에서도 동작하도록 PyFort를 갱신해 주기를 바라는 마음에서 언급할 가치가 있습니다.
