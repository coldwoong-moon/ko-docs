<!-- 원문: https://numpy.org/doc/stable/f2py/advanced/use_cases.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 고급 F2PY 사용 사례

## F2PY가 생성한 모듈에 사용자 정의 함수 추가하기

사용자 정의 Python C/API 함수는 `usercode`와 `pymethoddef` 문을 사용해 시그니처 파일 안에 정의할 수 있습니다(이 문들은 `python module` 블록 안에서 사용해야 합니다). 예를 들어 다음 시그니처 파일 `spam.pyf`는

```python
!    -*- f90 -*-
python module spam
    usercode '''
  static char doc_spam_system[] = "Execute a shell command.";
  static PyObject *spam_system(PyObject *self, PyObject *args)
  {
    char *command;
    int sts;

    if (!PyArg_ParseTuple(args, "s", &command))
        return NULL;
    sts = system(command);
    return Py_BuildValue("i", sts);
  }
    '''
    pymethoddef '''
    {"system",  spam_system, METH_VARARGS, doc_spam_system},
    '''
end python module spam
```

C 라이브러리 함수 `system()`을 래핑합니다:

```python
f2py -c spam.pyf
```

그러면 Python에서 다음과 같이 사용할 수 있습니다.

```python
>>> import spam
>>> status = spam.system('whoami')
pearu
>>> status = spam.system('blah')
sh: line 1: blah: command not found
```

## 사용자 정의 변수 추가하기

다음 예제는 F2PY가 생성한 모듈의 딕셔너리를 수정하여 F2PY가 생성한 확장 모듈에 사용자 정의 변수를 추가하는 방법을 보여 줍니다. 다음 시그니처 파일을 살펴보세요(`f2py -c var.pyf`로 컴파일합니다).

```fortran
!    -*- f90 -*-
python module var
  usercode '''
    int BAR = 5;
  '''
  interface
    usercode '''
      PyDict_SetItemString(d,"BAR",PyLong_FromLong(BAR));
    '''
  end interface
end python module
```

두 번째 `usercode` 문은 `interface` 블록 안에 정의해야 하며, 모듈 딕셔너리는 변수 `d`를 통해 사용할 수 있다는 점에 유의하세요(자세한 내용은 `f2py var.pyf`가 생성하는 `varmodule.c`를 참고하세요).

Python에서의 사용법:

```python
>>> import var
>>> var.BAR
5
```

## KIND 지정자 다루기

현재 F2PY는 `<kindselector>`가 숫자 정수(예: 1, 2, 4,…)인 `<type spec>(kind=<kindselector>)` 선언만 처리할 수 있으며, 함수 호출 `KIND(..)`나 다른 표현식은 처리할 수 없습니다. F2PY는 대응하는 C 타입이 무엇인지 알아야 하는데, 이에 대한 일반적인 해결책은 구현하기에 너무 복잡합니다.

그러나 F2PY는 이 어려움을 극복할 수 있는 훅을 제공합니다. 즉 사용자가 자신만의 <Fortran 타입>에서 <C 타입>으로의 매핑을 정의할 수 있습니다. 예를 들어 Fortran 90 코드에 다음이 포함되어 있다면:

```python
REAL(kind=KIND(0.0D0)) ...
```

다음과 같은 Python 딕셔너리를 담은 매핑 파일을 만드세요:

```python
{'real': {'KIND(0.0D0)': 'double'}}
```

위는 한 예입니다.

`--f2cmap` 명령줄 옵션을 사용해 파일 이름을 F2PY에 전달하세요. 기본적으로 F2PY는 파일 이름이 현재 작업 디렉터리의 `.f2py_f2cmap`이라고 가정합니다.

더 일반적으로 f2cmap 파일에는 다음과 같은 항목을 가진 딕셔너리가 있어야 합니다:

```python
<Fortran typespec> : {<selector_expr>:<C type>}
```

이 딕셔너리는 다음 Fortran 타입과:

```python
<Fortran typespec>([kind=]<selector_expr>)
```

대응하는 <C 타입> 사이의 매핑을 정의합니다. <C 타입>은 다음 중 하나일 수 있습니다:

```python
double
float
long_double
char
signed_char
unsigned_char
short
unsigned_short
int
long
long_long
unsigned
complex_float
complex_double
complex_long_double
string
```

예를 들어 다음 내용을 담은 Fortran 파일 `func1.f`가 있습니다.

```fortran
      subroutine func1(n, x, res)
        use, intrinsic :: iso_fortran_env, only: int64, real64
        implicit none
        integer(int64), intent(in) :: n
        real(real64), intent(in) :: x(n)
        real(real64), intent(out) :: res
Cf2py   intent(hide) :: n
        res = sum(x)
      end
```

`int64`와 `real64`를 유효한 `C` 데이터 타입으로 변환하려면 현재 디렉터리에 다음 내용의 `.f2py_f2cmap` 파일을 만들고

```python
dict(real=dict(real64='double'), integer=dict(int64='long long'))
```

평소처럼 모듈을 만들면 됩니다. F2PY는 현재 디렉터리에 `.f2py_f2cmap` 파일이 있는지 확인하고, 있으면 이를 사용해 `KIND` 지정자를 `C` 데이터 타입에 매핑합니다.

```sh
f2py -c func1.f -m func1
```

또는 매핑 파일을 `mapfile.txt` 같은 다른 이름으로 저장하고, `--f2cmap` 옵션을 사용해 이 정보를 F2PY에 전달할 수도 있습니다.

```sh
f2py -c func1.f -m func1 --f2cmap mapfile.txt
```

자세한 내용은 F2Py 소스 코드 `numpy/f2py/capi_maps.py`를 참고하세요.

## 문자열

### 가정 길이 문자열

Fortran에서 가정 길이(assumed length) 문자열 인수는 `character*(*)` 또는 `character(len=*)`로 선언합니다. 즉 이러한 인수의 길이는 런타임에 실제 문자열 인수에 의해 결정됩니다. `intent(in)` 인수의 경우 이처럼 길이 정보가 없어도 f2py가 제대로 동작하는 래퍼 함수를 구성하는 데 문제가 없습니다. 그러나 `intent(out)` 인수의 경우에는 길이 정보가 없으면 f2py가 생성한 래퍼에 문제가 됩니다. 그러한 인수를 위한 메모리 버퍼를 만드는 데 필요한 크기 정보가 없으며 F2PY가 길이를 0으로 가정하기 때문입니다. 가정 길이 문자열의 길이를 지정하는 방식에 따라, 아래의 예처럼 이 문제를 우회하는 방법이 있습니다.

`character*(*)` 출력 인수의 길이가 다른 입력 인수의 상태로 결정된다면, 시그니처 파일이나 f2py 주석 안에서 해당 인수에 대해 문자 선택자 부분에 길이를 지정하는 추가 선언을 더하여 필요한 연결을 설정할 수 있습니다. 예를 들어 Fortran 파일 `asterisk1.f90`을 살펴보세요.

```python
subroutine foo1(s)
  character*(*), intent(out) :: s
  !f2py character(f2py_len=12) s
  s = "123456789A12"
end subroutine foo1
```

`f2py -c asterisk1.f90 -m asterisk1`로 컴파일한 다음 Python에서 다음과 같이 합니다.

```python
>>> import asterisk1
>>> asterisk1.foo1()
b'123456789A12'
```

추가 선언 `character(f2py_len=12) s`는 f2py만 해석하며, `f2py_len=` 지정에서는 C 표현식을 길이 값으로 사용할 수 있다는 점에 유의하세요.

다음 예제에서는

```python
subroutine foo2(s, n)
  character(len=*), intent(out) :: s
  integer, intent(in) :: n
  !f2py character(f2py_len=n), depend(n) :: s
  s = "123456789A123456789B"(1:n)
end subroutine foo2
```

출력 가정 길이 문자열의 길이가 입력 인수 `n`에 따라 달라집니다. F2PY로 래핑한 뒤 Python에서는 다음과 같습니다.

```python
>>> import asterisk
>>> asterisk.foo2(2)
b'12'
>>> asterisk.foo2(12)
b'123456789A12'
>>>
```
