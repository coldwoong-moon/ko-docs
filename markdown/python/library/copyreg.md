<!-- 원문: https://docs.python.org/3.15/library/copyreg.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `copyreg` — `pickle` 지원 함수 등록

**소스 코드:** [Lib/copyreg.py](https://github.com/python/cpython/tree/3.15/Lib/copyreg.py)

---

`copyreg` 모듈은 특정 객체를 피클 하는 동안 사용되는 함수를 정의하는 방법을 제공합니다. [`pickle`](pickle.md#module-pickle "pickle: Convert Python objects to streams of bytes and back.")과 [`copy`](copy.md#module-copy "copy: Shallow and deep copy operations.") 모듈은 해당 객체를 피클 하거나 복사할 때 이 함수들을 사용합니다. 이 모듈은 클래스가 아닌 객체 생성자에 대한 구성 정보를 제공합니다. 이러한 생성자는 팩토리 함수나 클래스 인스턴스일 수 있습니다.

**copyreg.constructor(*object*)**
  *object*를 유효한 생성자로 선언합니다. *object*가 콜러블이 아니면 (따라서 생성자로 유효하지 않으면), [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

**copyreg.pickle(*type*, *function*, *constructor_ob=None*)**
  *function*이 *type* 형의 객체에 대한 “환원” 함수로 사용되어야 한다고 선언합니다. *function*는 문자열이나 2개에서 또는 6개 사이의 요소를 포함하는 튜플을 반환해야 합니다. *function*의 인터페이스에 대한 자세한 내용은 [`dispatch_table`](pickle.md#pickle.Pickler.dispatch_table "pickle.Pickler.dispatch_table")을 참조하십시오.

  *constructor_ob* 매개 변수는 레거시 기능이며 이제 무시되지만, 전달된다면 반드시 콜러블이어야 합니다.

  피클러 객체나 [`pickle.Pickler`](pickle.md#pickle.Pickler "pickle.Pickler")의 서브 클래스의 [`dispatch_table`](pickle.md#pickle.Pickler.dispatch_table "pickle.Pickler.dispatch_table") 어트리뷰트도 환원 함수를 선언하는 데 사용될 수 있습니다.

## 예제

아래 예제는 피클 함수를 등록하는 방법과 사용법을 보여줍니다.:

```python
>>> import copyreg, copy, pickle
>>> class C:
...     def __init__(self, a):
...         self.a = a
...
>>> def pickle_c(c):
...     print("pickling a C instance...")
...     return C, (c.a,)
...
>>> copyreg.pickle(C, pickle_c)
>>> c = C(1)
>>> d = copy.copy(c)
pickling a C instance...
>>> p = pickle.dumps(c)
pickling a C instance...
```
