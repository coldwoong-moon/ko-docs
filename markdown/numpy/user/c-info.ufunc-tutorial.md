<!-- 원문: https://numpy.org/doc/stable/user/c-info.ufunc-tutorial.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 나만의 ufunc 작성하기

내게는 힘이 있다!

— *He-Man*

## 새 유니버설 함수 만들기

이 글을 읽기 전에 [Extending and Embedding the Python Interpreter](https://docs.python.org/extending/index.html) 의 1절과 [NumPy를 확장하는 방법](c-info.how-to-extend.md)에 있는 튜토리얼을 읽거나 훑어보면서 Python용 C 확장의 기초에 익숙해지면 도움이 될 수 있습니다.

umath 모듈은 많은 ufunc을 만드는, 컴퓨터로 생성된 C 모듈입니다. 유니버설 함수를 만드는 방법의 예를 매우 많이 제공합니다. ufunc 메커니즘을 활용하는 자신만의 ufunc을 만드는 것도 어렵지 않습니다. 입력에 대해 요소별로 동작하게 하고 싶은 함수가 있다고 합시다. 새 ufunc을 만들면 다음을 처리하는 함수를 얻게 됩니다.

- 브로드캐스팅
- N차원 루프
- 메모리 사용을 최소화한 자동 타입 변환
- 선택적 출력 배열

자신만의 ufunc을 만드는 것은 어렵지 않습니다. 지원하려는 데이터 타입마다 1차원 루프만 있으면 됩니다. 각 1차원 루프는 특정한 시그니처를 가져야 하며, 고정 크기 데이터 타입의 ufunc만 사용할 수 있습니다. 내장 데이터 타입에 동작하는 새 ufunc을 만드는 데 사용하는 함수 호출은 아래에 나와 있습니다. 사용자 정의 데이터 타입의 ufunc을 등록하는 데에는 다른 메커니즘을 사용합니다.

다음 몇 개의 절에서는 쉽게 수정해 자신만의 ufunc을 만들 수 있는 예제 코드를 제시합니다. 이 예제들은 통계 모델링에서 흔히 쓰이는 함수인 logit 함수를 점점 더 완전하게 또는 복잡하게 만든 버전입니다. logit은 IEEE 표준(구체적으로 IEEE 754)의 마법 덕분에, 아래에서 만드는 모든 logit 함수가 자동으로 다음 동작을 갖는다는 점에서도 흥미롭습니다.

```python
>>> logit(0)
-inf
>>> logit(1)
inf
>>> logit(2)
nan
>>> logit(-2)
nan
```

함수 작성자가 inf나 nan을 수동으로 전파할 필요가 없으므로 이는 아주 좋은 점입니다.

## ufunc이 아닌 확장 예제

비교와 독자의 이해를 돕기 위해 numpy를 사용하지 않는 `logit` C 확장의 간단한 구현을 제시합니다.

이를 위해 세 개의 파일이 필요합니다. 첫 번째는 실제 코드를 담은 C 파일이고, 나머지는 모듈을 만드는 방법을 설명하는 두 개의 프로젝트 파일입니다.

> ```c
> #define PY_SSIZE_T_CLEAN
> #include <Python.h>
> #include <math.h>
>
> /*
>  * spammodule.c
>  * This is the C code for a non-numpy Python extension to
>  * define the logit function, where logit(p) = log(p/(1-p)).
>  * This function will not work on numpy arrays automatically.
>  * numpy.vectorize must be called in python to generate
>  * a numpy-friendly function.
>  *
>  * Details explaining the Python-C API can be found under
>  * 'Extending and Embedding' and 'Python/C API' at
>  * docs.python.org .
>  */
>
>
> /* This declares the logit function */
> static PyObject *spam_logit(PyObject *self, PyObject *args);
>
> /*
>  * This tells Python what methods this module has.
>  * See the Python-C API for more information.
>  */
> static PyMethodDef SpamMethods[] = {
>     {"logit",
>         spam_logit,
>         METH_VARARGS, "compute logit"},
>     {NULL, NULL, 0, NULL}
> };
>
> /*
>  * This actually defines the logit function for
>  * input args from Python.
>  */
>
> static PyObject *spam_logit(PyObject *self, PyObject *args)
> {
>     double p;
>
>     /* This parses the Python argument into a double */
>     if(!PyArg_ParseTuple(args, "d", &p)) {
>         return NULL;
>     }
>
>     /* THE ACTUAL LOGIT FUNCTION */
>     p = p/(1-p);
>     p = log(p);
>
>     /*This builds the answer back into a python object */
>     return Py_BuildValue("d", p);
> }
>
> /* This initiates the module using the above definitions. */
> static struct PyModuleDef moduledef = {
>     PyModuleDef_HEAD_INIT,
>     "spam",
>     NULL,
>     -1,
>     SpamMethods,
>     NULL,
>     NULL,
>     NULL,
>     NULL
> };
>
> PyMODINIT_FUNC PyInit_spam(void)
> {
>     PyObject *m;
>     m = PyModule_Create(&moduledef);
>     if (!m) {
>         return NULL;
>     }
>     return m;
> }
> ```

모듈을 만들려면 Python 패키지를 만들 때와 같이 진행합니다. 빌드 백엔드를 정의하는 `pyproject.toml` 파일을 만들고, 그다음 해당 백엔드에서 코드를 컴파일하는 방법을 설명하는 또 다른 파일을 만듭니다. 백엔드로는 numpy 자체에서도 사용하는 `meson-python`을 권장하지만, 아래에서는 더 오래된 `setuptools`를 사용하는 방법도 보여 줍니다.

meson
setuptools

샘플 `pyproject.toml`과 `meson.build`입니다.

```toml
[project]
name = "spam"
version = "0.1"

[build-system]
requires = ["meson-python"]
build-backend = "mesonpy"
```

```meson
project('spam', 'c')

py = import('python').find_installation()

sources = files('spammodule.c')

extension_module = py.extension_module(
  'spam',
  sources,
  install: true,
)
```

샘플 `pyproject.toml`과 `setup.py`입니다.

```toml
[project]
name = "spam"
version = "0.1"

[build-system]
requires = ["setuptools"]
build-backend = "setuptools.build_meta"
```

```python
from setuptools import setup, Extension

spammodule = Extension('spam', sources=['spammodule.c'])

setup(name='spam', version='1.0',
      ext_modules=[spammodule])
```

위의 둘 중 어느 것으로든 다음과 같이 `spam` 패키지를 빌드하고 설치할 수 있습니다.

```bash
pip install .
```

`spam` 모듈을 python으로 임포트하면 `spam.logit`으로 logit을 호출할 수 있습니다. 위에서 사용한 함수는 numpy 배열에 그대로 적용할 수 없다는 점에 유의하세요. 그렇게 하려면 함수에 [`numpy.vectorize`](../reference/generated/numpy.vectorize.md#numpy.vectorize "numpy.vectorize")를 호출해야 합니다. 예를 들면 다음과 같습니다:

```python
>>> import numpy as np
>>> import spam
>>> spam.logit(0)
-inf
>>> spam.logit(1)
inf
>>> spam.logit(0.5)
0.0
>>> x = np.linspace(0,1,10)
>>> spam.logit(x)
TypeError: only length-1 arrays can be converted to Python scalars
>>> f = np.vectorize(spam.logit)
>>> f(x)
array([       -inf, -2.07944154, -1.25276297, -0.69314718, -0.22314355,
    0.22314355,  0.69314718,  1.25276297,  2.07944154,         inf])
```

결과로 얻은 LOGIT 함수는 빠르지 않습니다! `numpy.vectorize`는 단순히 `spam.logit`을 루프로 호출합니다. 루프는 C 수준에서 수행되지만 numpy 배열이 계속해서 해석되고 다시 만들어집니다. 이는 비용이 많이 듭니다. 저자가 `numpy.vectorize(spam.logit)`을 아래에서 만드는 logit ufunc과 비교했을 때 logit ufunc이 거의 정확히 4배 빨랐습니다. 물론 함수의 특성에 따라 속도 향상은 이보다 크거나 작을 수 있습니다.

## 하나의 dtype에 대한 NumPy ufunc 예제

단순하게 하기 위해 단일 dtype인 `'f8'` `double`에 대한 ufunc을 제시합니다. 앞 절과 마찬가지로 먼저 `.c` 파일을 제시하고, 그다음 ufunc을 담은 `npufunc` 모듈을 만드는 데 사용하는 파일들을 제시합니다.

코드에서 ufunc의 실제 계산에 해당하는 부분은 `/* BEGIN main ufunc computation */`과 `/* END main ufunc computation */`으로 표시되어 있습니다. 이 두 줄 사이의 코드가 자신만의 ufunc을 만들기 위해 주로 변경해야 하는 부분입니다.

> ```c
> #define PY_SSIZE_T_CLEAN
> #include <Python.h>
> #include "numpy/ndarraytypes.h"
> #include "numpy/ufuncobject.h"
> #include "numpy/npy_3kcompat.h"
> #include <math.h>
>
> /*
>  * single_type_logit.c
>  * This is the C code for creating your own
>  * NumPy ufunc for a logit function.
>  *
>  * In this code we only define the ufunc for
>  * a single dtype. The computations that must
>  * be replaced to create a ufunc for
>  * a different function are marked with BEGIN
>  * and END.
>  *
>  * Details explaining the Python-C API can be found under
>  * 'Extending and Embedding' and 'Python/C API' at
>  * docs.python.org .
>  */
>
> static PyMethodDef LogitMethods[] = {
>     {NULL, NULL, 0, NULL}
> };
>
> /* The loop definition must precede the PyMODINIT_FUNC. */
>
> static void double_logit(char **args, const npy_intp *dimensions,
>                          const npy_intp *steps, void *data)
> {
>     npy_intp i;
>     npy_intp n = dimensions[0];
>     char *in = args[0], *out = args[1];
>     npy_intp in_step = steps[0], out_step = steps[1];
>
>     double tmp;
>
>     for (i = 0; i < n; i++) {
>         /* BEGIN main ufunc computation */
>         tmp = *(double *)in;
>         tmp /= 1 - tmp;
>         *((double *)out) = log(tmp);
>         /* END main ufunc computation */
>
>         in += in_step;
>         out += out_step;
>     }
> }
>
> /* This a pointer to the above function */
> PyUFuncGenericFunction funcs[1] = {&double_logit};
>
> /* These are the input and return dtypes of logit.*/
> static const char types[2] = {NPY_DOUBLE, NPY_DOUBLE};
>
> static struct PyModuleDef moduledef = {
>     PyModuleDef_HEAD_INIT,
>     "npufunc",
>     NULL,
>     -1,
>     LogitMethods,
>     NULL,
>     NULL,
>     NULL,
>     NULL
> };
>
> PyMODINIT_FUNC PyInit_npufunc(void)
> {
>     PyObject *m, *logit, *d;
>
>     import_array();
>     import_umath();
>
>     m = PyModule_Create(&moduledef);
>     if (!m) {
>         return NULL;
>     }
>
>     logit = PyUFunc_FromFuncAndData(funcs, NULL, types, 1, 1, 1,
>                                     PyUFunc_None, "logit",
>                                     "logit_docstring", 0);
>
>     d = PyModule_GetDict(m);
>
>     PyDict_SetItemString(d, "logit", logit);
>     Py_DECREF(logit);
>
>     return m;
> }
> ```

모듈을 만드는 데 필요한 파일에서 이전 예제와의 주된 차이는 이제 numpy에 대한 의존성을 선언해야 한다는 것입니다.

meson
setuptools

샘플 `pyproject.toml`과 `meson.build`입니다.

```toml
[project]
name = "npufunc"
dependencies = ["numpy"]
version = "0.1"

[build-system]
requires = ["meson-python", "numpy"]
build-backend = "mesonpy"
```

```meson
project('npufunc', 'c')

py = import('python').find_installation()
np_dep = dependency('numpy')

sources = files('single_type_logit.c')

extension_module = py.extension_module(
  'npufunc',
  sources,
  dependencies: [np_dep],
  install: true,
)
```

샘플 `pyproject.toml`과 `setup.py`입니다.

```toml
[project]
name = "npufunc"
dependencies = ["numpy"]
version = "0.1"

[build-system]
requires = ["setuptools", "numpy"]
build-backend = "setuptools.build_meta"
```

```python
from setuptools import setup, Extension
from numpy import get_include

npufunc = Extension('npufunc',
                    sources=['single_type_logit.c'],
                    include_dirs=[get_include()])

setup(name='npufunc', version='1.0', ext_modules=[npufunc])
```

위의 것을 설치한 뒤에는 다음과 같이 임포트하고 사용할 수 있습니다:

```python
>>> import numpy as np
>>> import npufunc
>>> npufunc.logit(0.5)
np.float64(0.0)
>>> a = np.linspace(0, 1, 5)
>>> npufunc.logit(a)
array([       -inf, -1.09861229,  0.        ,  1.09861229,         inf])
```

## 여러 dtype을 지원하는 NumPy ufunc 예제

이제 위의 예제를 float, double, long double에 대한 내부 루프를 갖춘 완전한 `logit` ufunc으로 확장합니다. 여기서는 소스 파일을 `single_type_logit.c`에서 `multi_type_logit.c`로 바꿔야 한다는 점을 제외하면 위와 같은 빌드 파일을 사용할 수 있습니다.

코드에서 ufunc의 실제 계산에 해당하는 부분들은 `/* BEGIN main ufunc computation */`과 `/* END main ufunc computation */`으로 표시되어 있습니다. 이 두 줄 사이의 코드가 자신만의 ufunc을 만들기 위해 주로 변경해야 하는 부분입니다.

> ```c
> #define PY_SSIZE_T_CLEAN
> #include <Python.h>
> #include "numpy/ndarraytypes.h"
> #include "numpy/ufuncobject.h"
> #include <math.h>
>
> /*
>  * multi_type_logit.c
>  * This is the C code for creating your own
>  * NumPy ufunc for a logit function.
>  *
>  * Each function of the form type_logit defines the
>  * logit function for a different numpy dtype. Each
>  * of these functions must be modified when you
>  * create your own ufunc. The computations that must
>  * be replaced to create a ufunc for
>  * a different function are marked with BEGIN
>  * and END.
>  *
>  * Details explaining the Python-C API can be found under
>  * 'Extending and Embedding' and 'Python/C API' at
>  * docs.python.org .
>  *
>  */
>
> static PyMethodDef LogitMethods[] = {
>     {NULL, NULL, 0, NULL}
> };
>
> /* The loop definitions must precede the PyMODINIT_FUNC. */
>
> static void long_double_logit(char **args, const npy_intp *dimensions,
>                               const npy_intp *steps, void *data)
> {
>     npy_intp i;
>     npy_intp n = dimensions[0];
>     char *in = args[0], *out = args[1];
>     npy_intp in_step = steps[0], out_step = steps[1];
>
>     long double tmp;
>
>     for (i = 0; i < n; i++) {
>         /* BEGIN main ufunc computation */
>         tmp = *(long double *)in;
>         tmp /= 1 - tmp;
>         *((long double *)out) = logl(tmp);
>         /* END main ufunc computation */
>
>         in += in_step;
>         out += out_step;
>     }
> }
>
> static void double_logit(char **args, const npy_intp *dimensions,
>                          const npy_intp *steps, void *data)
> {
>     npy_intp i;
>     npy_intp n = dimensions[0];
>     char *in = args[0], *out = args[1];
>     npy_intp in_step = steps[0], out_step = steps[1];
>
>     double tmp;
>
>     for (i = 0; i < n; i++) {
>         /* BEGIN main ufunc computation */
>         tmp = *(double *)in;
>         tmp /= 1 - tmp;
>         *((double *)out) = log(tmp);
>         /* END main ufunc computation */
>
>         in += in_step;
>         out += out_step;
>     }
> }
>
> static void float_logit(char **args, const npy_intp *dimensions,
>                        const npy_intp *steps, void *data)
> {
>     npy_intp i;
>     npy_intp n = dimensions[0];
>     char *in = args[0], *out = args[1];
>     npy_intp in_step = steps[0], out_step = steps[1];
>
>     float tmp;
>
>     for (i = 0; i < n; i++) {
>         /* BEGIN main ufunc computation */
>         tmp = *(float *)in;
>         tmp /= 1 - tmp;
>         *((float *)out) = logf(tmp);
>         /* END main ufunc computation */
>
>         in += in_step;
>         out += out_step;
>     }
> }
>
>
>
> /*This gives pointers to the above functions*/
> PyUFuncGenericFunction funcs[3] = {&float_logit,
>                                    &double_logit,
>                                    &long_double_logit};
>
> static const char types[6] = {NPY_FLOAT, NPY_FLOAT,
>                               NPY_DOUBLE, NPY_DOUBLE,
>                               NPY_LONGDOUBLE, NPY_LONGDOUBLE};
>
> static struct PyModuleDef moduledef = {
>     PyModuleDef_HEAD_INIT,
>     "npufunc",
>     NULL,
>     -1,
>     LogitMethods,
>     NULL,
>     NULL,
>     NULL,
>     NULL
> };
>
> PyMODINIT_FUNC PyInit_npufunc(void)
> {
>     PyObject *m, *logit, *d;
>
>     import_array();
>     import_umath();
>
>     m = PyModule_Create(&moduledef);
>     if (!m) {
>         return NULL;
>     }
>
>     logit = PyUFunc_FromFuncAndData(funcs, NULL, types, 4, 1, 1,
>                                     PyUFunc_None, "logit",
>                                     "logit_docstring", 0);
>
>     d = PyModule_GetDict(m);
>
>     PyDict_SetItemString(d, "logit", logit);
>     Py_DECREF(logit);
>
>     return m;
> }
> ```

위의 것을 설치한 뒤에는 다음과 같이 임포트하고 사용할 수 있습니다.

```python
>>> import numpy as np
>>> import npufunc
>>> npufunc.logit(0.5)
np.float64(0.0)
>>> a = np.linspace(0, 1, 5, dtype=np.float32)
>>> npufunc.logit(a)
<python-input-4>:1: RuntimeWarning: divide by zero encountered in logit
array([      -inf, -1.0986123,  0.       ,  1.0986123,        inf],
      dtype=float32)
```

참고

사용자 정의 ufunc에서 `float16`(반정밀도)을 지원하는 것은 비표준 C 표현과 변환 요구 사항 때문에 더 복잡합니다. 위 코드는 `float16` 입력을 처리할 수 있지만 `float32`로 변환하여 처리합니다. 그러면 결과도 `float32`가 되지만, `npufunc.logit(a, out=np.empty_like(a))`처럼 적절한 출력을 전달하여 다시 `float16`으로 변환할 수 있습니다. 실제 `float16` 루프의 예는 numpy 소스 코드를 참고하세요.

## 여러 인수/반환값을 가진 NumPy ufunc 예제

여러 인수를 가진 ufunc을 만드는 것은 어렵지 않습니다. 여기서는 logit ufunc의 코드를 수정하여 `(A * B, logit(A * B))`를 계산합니다. 단순하게 하기 위해 double에 대한 루프만 만듭니다.

모듈을 만드는 데 필요한 파일은 소스 파일 이름이 `multi_arg_logit.c`로 바뀌는 것 외에는 이전과 같으므로, 이번에도 C 코드만 제시합니다.

C 파일은 아래와 같습니다. 생성되는 ufunc은 두 인수 `A`와 `B`를 받습니다. 첫 번째 요소가 `A * B`이고 두 번째 요소가 `logit(A * B)`인 튜플을 반환합니다. 브로드캐스팅과 그 밖의 모든 ufunc 특성을 자동으로 지원한다는 점에 주목하세요.

> ```c
> #define PY_SSIZE_T_CLEAN
> #include <Python.h>
> #include "numpy/ndarraytypes.h"
> #include "numpy/ufuncobject.h"
> #include <math.h>
>
> /*
>  * multi_arg_logit.c
>  * This is the C code for creating your own
>  * NumPy ufunc for a multiple argument, multiple
>  * return value ufunc. The places where the
>  * ufunc computation is carried out are marked
>  * with comments.
>  *
>  * Details explaining the Python-C API can be found under
>  * 'Extending and Embedding' and 'Python/C API' at
>  * docs.python.org.
>  */
>
> static PyMethodDef LogitMethods[] = {
>     {NULL, NULL, 0, NULL}
> };
>
> /* The loop definition must precede the PyMODINIT_FUNC. */
>
> static void double_logitprod(char **args, const npy_intp *dimensions,
>                              const npy_intp *steps, void *data)
> {
>     npy_intp i;
>     npy_intp n = dimensions[0];
>     char *in1 = args[0], *in2 = args[1];
>     char *out1 = args[2], *out2 = args[3];
>     npy_intp in1_step = steps[0], in2_step = steps[1];
>     npy_intp out1_step = steps[2], out2_step = steps[3];
>
>     double tmp;
>
>     for (i = 0; i < n; i++) {
>         /* BEGIN main ufunc computation */
>         tmp = *(double *)in1;
>         tmp *= *(double *)in2;
>         *((double *)out1) = tmp;
>         *((double *)out2) = log(tmp / (1 - tmp));
>         /* END main ufunc computation */
>
>         in1 += in1_step;
>         in2 += in2_step;
>         out1 += out1_step;
>         out2 += out2_step;
>     }
> }
>
> /*This a pointer to the above function*/
> PyUFuncGenericFunction funcs[1] = {&double_logitprod};
>
> /* These are the input and return dtypes of logit.*/
>
> static const char types[4] = {NPY_DOUBLE, NPY_DOUBLE,
>                               NPY_DOUBLE, NPY_DOUBLE};
>
> static struct PyModuleDef moduledef = {
>     PyModuleDef_HEAD_INIT,
>     "npufunc",
>     NULL,
>     -1,
>     LogitMethods,
>     NULL,
>     NULL,
>     NULL,
>     NULL
> };
>
> PyMODINIT_FUNC PyInit_npufunc(void)
> {
>     PyObject *m, *logit, *d;
>
>     import_array();
>     import_umath();
>
>     m = PyModule_Create(&moduledef);
>     if (!m) {
>         return NULL;
>     }
>
>     logit = PyUFunc_FromFuncAndData(funcs, NULL, types, 1, 2, 2,
>                                     PyUFunc_None, "logit",
>                                     "logit_docstring", 0);
>
>     d = PyModule_GetDict(m);
>
>     PyDict_SetItemString(d, "logit", logit);
>     Py_DECREF(logit);
>
>     return m;
> }
> ```

## 구조화된 배열 dtype 인수를 받는 NumPy ufunc 예제

이 예제는 구조화된 배열 dtype에 대한 ufunc을 만드는 방법을 보여 줍니다. 예제로 dtype이 `'u8,u8,u8'`인 두 배열을 더하는 간단한 ufunc을 제시합니다. [`PyUFunc_FromFuncAndData`](../reference/c-api/ufunc.md#c.PyUFunc_FromFuncAndData "PyUFunc_FromFuncAndData") 호출로는 사용자 정의 dtype과 구조화된 배열 dtype에 대한 ufunc을 등록할 수 없으므로 과정이 다른 예제와 조금 다릅니다. ufunc 설정을 마치려면 [`PyUFunc_RegisterLoopForDescr`](../reference/c-api/ufunc.md#c.PyUFunc_RegisterLoopForDescr "PyUFunc_RegisterLoopForDescr")도 호출해야 합니다.

모듈을 만드는 데 필요한 파일은 소스 파일이 이제 `add_triplet.c`라는 점을 제외하면 이번에도 이전과 정확히 같으므로, C 코드만 제시합니다.

> ```c
> #define PY_SSIZE_T_CLEAN
> #include <Python.h>
> #include "numpy/ndarraytypes.h"
> #include "numpy/ufuncobject.h"
> #include "numpy/npy_3kcompat.h"
> #include <math.h>
>
> /*
>  * add_triplet.c
>  * This is the C code for creating your own
>  * NumPy ufunc for a structured array dtype.
>  *
>  * Details explaining the Python-C API can be found under
>  * 'Extending and Embedding' and 'Python/C API' at
>  * docs.python.org.
>  */
>
> static PyMethodDef StructUfuncTestMethods[] = {
>     {NULL, NULL, 0, NULL}
> };
>
> /* The loop definition must precede the PyMODINIT_FUNC. */
>
> static void add_uint64_triplet(char **args, const npy_intp *dimensions,
>                                const npy_intp *steps, void *data)
> {
>     npy_intp i;
>     npy_intp is1 = steps[0];
>     npy_intp is2 = steps[1];
>     npy_intp os = steps[2];
>     npy_intp n = dimensions[0];
>     uint64_t *x, *y, *z;
>
>     char *i1 = args[0];
>     char *i2 = args[1];
>     char *op = args[2];
>
>     for (i = 0; i < n; i++) {
>
>         x = (uint64_t *)i1;
>         y = (uint64_t *)i2;
>         z = (uint64_t *)op;
>
>         z[0] = x[0] + y[0];
>         z[1] = x[1] + y[1];
>         z[2] = x[2] + y[2];
>
>         i1 += is1;
>         i2 += is2;
>         op += os;
>     }
> }
>
> static struct PyModuleDef moduledef = {
>     PyModuleDef_HEAD_INIT,
>     "npufunc",
>     NULL,
>     -1,
>     StructUfuncTestMethods,
>     NULL,
>     NULL,
>     NULL,
>     NULL
> };
>
> PyMODINIT_FUNC PyInit_npufunc(void)
> {
>     PyObject *m, *add_triplet, *d;
>     PyObject *dtype_dict;
>     PyArray_Descr *dtype;
>     PyArray_Descr *dtypes[3];
>
>     import_array();
>     import_umath();
>
>     m = PyModule_Create(&moduledef);
>     if (m == NULL) {
>         return NULL;
>     }
>
>     /* Create a new ufunc object */
>     add_triplet = PyUFunc_FromFuncAndData(NULL, NULL, NULL, 0, 2, 1,
>                                           PyUFunc_None, "add_triplet",
>                                           "add_triplet_docstring", 0);
>
>     dtype_dict = Py_BuildValue("[(s, s), (s, s), (s, s)]",
>                                "f0", "u8", "f1", "u8", "f2", "u8");
>     PyArray_DescrConverter(dtype_dict, &dtype);
>     Py_DECREF(dtype_dict);
>
>     dtypes[0] = dtype;
>     dtypes[1] = dtype;
>     dtypes[2] = dtype;
>
>     /* Register ufunc for structured dtype */
>     PyUFunc_RegisterLoopForDescr((PyUFuncObject *)add_triplet,
>                                  dtype,
>                                  &add_uint64_triplet,
>                                  dtypes,
>                                  NULL);
>
>     d = PyModule_GetDict(m);
>
>     PyDict_SetItemString(d, "add_triplet", add_triplet);
>     Py_DECREF(add_triplet);
>     return m;
> }
> ```

사용 예시:

```python
>>> import npufunc
>>> import numpy as np
>>> a = np.array([(1, 2, 3), (4, 5, 6)], "u8,u8,u8")
>>> npufunc.add_triplet(a, a)
array([(2,  4,  6), (8, 10, 12)],
      dtype=[('f0', '<u8'), ('f1', '<u8'), ('f2', '<u8')])
```
