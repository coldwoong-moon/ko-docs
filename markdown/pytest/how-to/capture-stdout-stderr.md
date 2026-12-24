<!-- 원문: https://docs.pytest.org/en/stable/how-to/capture-stdout-stderr.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# stdout/stderr 출력을 캡처하는 방법

pytest는 [`--capture=`](../reference/reference.md#cmdoption-capture) 명령줄 인수나 픽스처로 설정한 방식에 따라 stdout과 stderr를 가로챕니다. `--capture=` 플래그는 보고 방식을 설정하고, 픽스처는 더 세밀한 제어를 제공하며 테스트 중에 출력을 살펴볼 수 있게 합니다. 보고서는 [`-r`](../reference/reference.md#cmdoption-r) 플래그로 사용자 지정할 수 있습니다.

## 기본 stdout/stderr/stdin 캡처 동작

테스트를 실행하는 동안 `stdout`과 `stderr`로 보낸 모든 출력은 캡처됩니다. 테스트나 준비 메서드가 실패하면 대개 해당하는 캡처된 출력이 실패 트레이스백과 함께 표시됩니다. (이 동작은 [`--show-capture`](../reference/reference.md#cmdoption-show-capture) 명령줄 옵션으로 설정할 수 있습니다).

또한 `stdin`은 읽으려고 하면 실패하는 “null” 객체로 설정됩니다. 자동화된 테스트를 실행할 때 대화형 입력을 기다리는 것이 바람직한 경우는 거의 없기 때문입니다.

기본적으로 캡처는 저수준 파일 디스크립터에 대한 쓰기를 가로채는 방식으로 이루어집니다. 따라서 단순한 print 문의 출력뿐 아니라 테스트가 시작한 하위 프로세스의 출력도 캡처할 수 있습니다.

## 캡처 방법 설정하기 또는 캡처 비활성화하기

`pytest`가 캡처를 수행하는 방법은 세 가지입니다.

- `fd`(파일 디스크립터) 수준 캡처(기본값): 운영 체제 파일 디스크립터 1과 2로 가는 모든 쓰기를 캡처합니다.
- `sys` 수준 캡처: Python 파일 `sys.stdout`과 `sys.stderr`에 대한 쓰기만 캡처합니다. 파일 디스크립터에 대한 쓰기는 캡처하지 않습니다.
- `tee-sys` 캡처: `sys.stdout`과 `sys.stderr`에 대한 Python 쓰기를 캡처하면서 실제 `sys.stdout`과 `sys.stderr`로도 그대로 전달합니다. 따라서 출력을 ‘실시간으로 출력’하면서 junitxml 같은 플러그인에서 사용할 수 있도록 캡처할 수 있습니다(pytest 5.4의 새 기능).

명령줄에서 출력 캡처 메커니즘을 바꿀 수 있습니다.

```bash
pytest -s                  # disable all capturing
pytest --capture=sys       # replace sys.stdout/stderr with in-mem files
pytest --capture=fd        # also point filedescriptors 1 and 2 to temp file
pytest --capture=tee-sys   # combines 'sys' and '-s', capturing sys.stdout/stderr
                           # and passing it along to the actual sys.stdout/stderr
```

## 디버깅에 print 문 사용하기

stdout/stderr 출력을 기본으로 캡처할 때의 주요 이점 하나는 디버깅에 print 문을 사용할 수 있다는 것입니다.

```python
# content of test_module.py

def setup_function(function):
    print("setting up", function)

def test_func1():
    assert True

def test_func2():
    assert False
```

이 모듈을 실행하면 실패한 함수의 출력만 정확히 표시되고 다른 함수의 출력은 숨겨집니다.

```pytest
$ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 2 items

test_module.py .F                                                    [100%]

================================= FAILURES =================================
________________________________ test_func2 ________________________________

    def test_func2():
>       assert False
E       assert False

test_module.py:12: AssertionError
-------------------------- Captured stdout setup ---------------------------
setting up <function test_func2 at 0xdeadbeef0001>
========================= short test summary info ==========================
FAILED test_module.py::test_func2 - assert False
======================= 1 failed, 1 passed in 0.12s ========================
```

## 테스트 함수에서 캡처된 출력에 접근하기

[`capsys`](../reference/reference.md#std-fixture-capsys), [`capteesys`](../reference/reference.md#std-fixture-capteesys), [`capsysbinary`](../reference/reference.md#std-fixture-capsysbinary), [`capfd`](../reference/reference.md#std-fixture-capfd), [`capfdbinary`](../reference/reference.md#std-fixture-capfdbinary) 픽스처를 사용하면 테스트 실행 중에 생긴 `stdout`/`stderr` 출력에 접근할 수 있습니다.

다음은 출력과 관련된 검사를 하는 테스트 함수의 예입니다.

```python
def test_myoutput(capsys):  # or use "capfd" for fd-level
    print("hello")
    sys.stderr.write("world\n")
    captured = capsys.readouterr()
    assert captured.out == "hello\n"
    assert captured.err == "world\n"
    print("next")
    captured = capsys.readouterr()
    assert captured.out == "next\n"
```

`readouterr()` 호출은 그때까지의 출력을 스냅숏으로 가져오며, 캡처는 계속됩니다. 테스트 함수가 끝나면 원래 스트림이 복원됩니다. 이런 식으로 [`capsys`](../reference/reference.md#std-fixture-capsys)를 사용하면 테스트가 출력 스트림의 설정이나 재설정을 신경 쓸 필요가 없으며, pytest 자체의 테스트별 캡처와도 잘 어울립니다.

`readouterr()`의 반환값은 `out`과 `err` 두 어트리뷰트가 있는 `namedtuple`입니다.

테스트 대상 코드가 텍스트가 아닌 데이터(`bytes`)를 쓴다면, `readouterr` 메서드가 `bytes`를 반환하는 [`capsysbinary`](../reference/reference.md#std-fixture-capsysbinary) 픽스처로 캡처할 수 있습니다.

파일 디스크립터 수준에서 캡처하려면 [`capfd`](../reference/reference.md#std-fixture-capfd) 픽스처를 사용할 수 있습니다. 인터페이스는 완전히 같지만, 운영 체제 수준의 출력 스트림(FD1과 FD2)에 직접 쓰는 라이브러리나 하위 프로세스의 출력도 캡처할 수 있습니다. [`capsysbinary`](../reference/reference.md#std-fixture-capsysbinary)와 비슷하게, [`capfdbinary`](../reference/reference.md#std-fixture-capfdbinary)를 사용하면 파일 디스크립터 수준에서 `bytes`를 캡처할 수 있습니다.

테스트 안에서 캡처를 일시적으로 비활성화할 수 있도록 캡처 픽스처에는 컨텍스트 관리자로 사용할 수 있는 `disabled()` 메서드가 있습니다. 이 메서드는 `with` 블록 안에서 캡처를 비활성화합니다.

```python
def test_disabling_capturing(capsys):
    print("this output is captured")
    with capsys.disabled():
        print("output not captured, going directly to sys.stdout")
    print("this output is also captured")
```

참고

[`capsys`](../reference/reference.md#std-fixture-capsys)나 [`capfd`](../reference/reference.md#std-fixture-capfd) 같은 캡처 픽스처를 사용하면 `-s`나 `--capture=no` 같은 명령줄 옵션으로 설정한 전역 캡처 설정보다 우선합니다.

즉 전역 캡처가 비활성화되어 있더라도, 캡처 픽스처를 사용하는 테스트 안에서 생성된 출력은 여전히 캡처되며 `readouterr()`로 얻을 수 있습니다.
