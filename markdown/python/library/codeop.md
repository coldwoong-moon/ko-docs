<!-- 원문: https://docs.python.org/3.15/library/codeop.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `codeop` — 파이썬 코드 컴파일

**소스 코드:** [Lib/codeop.py](https://github.com/python/cpython/tree/3.15/Lib/codeop.py)

---

`codeop` 모듈은 [`code`](code.md#module-code "code: Facilities to implement read-eval-print loops.") 모듈에서 수행되는 것처럼 파이썬 read-eval-print 루프를 에뮬레이트 할 수 있는 유틸리티를 제공합니다. 결과적으로, 이 모듈을 직접 사용하고 싶지 않을 것입니다; 프로그램에 그러한 루프를 포함하려면 대신 `code` 모듈을 사용하는 것이 좋습니다.

이 작업에는 두 가지 부분이 있습니다:

1. 입력 줄이 파이썬 문장을 완성하는지 알려주는 것: 간단히 말해서, ‘`>>>`’ 나 ‘`...`’ 를 다음에 인쇄할지 알려주기.
2. 사용자가 입력한 퓨처 문을 기억해서, 후속 입력을 컴파일할 때 이것들이 효과가 있도록 하기.

`codeop` 모듈은 이들 각각을 수행하는 방법과 둘 다를 수행하는 방법을 제공합니다.

단지 전자를 수행하려면:

**codeop.compile_command(*source*, *filename='<input>'*, *symbol='single'*)**
  *source*를 컴파일하려고 시도합니다. *source*는 파이썬 코드의 문자열이어야 하며, *source*가 유효한 파이썬 코드면 코드 객체를 반환합니다. 이 경우, 코드 객체의 filename 어트리뷰트는 *filename*가 되는데, 기본값은 `'<input>'`입니다. *source*가 *유효한 파이썬 코드가 *아니지만* 유효한 파이썬 코드의 앞부분이면 `None`을 반환합니다.

  *source*에 문제가 있으면, 예외가 발생합니다. 유효하지 않은 파이썬 구문이 있으면 [`SyntaxError`](../builtins/exceptions.md#SyntaxError "SyntaxError")가 발생하고, 유효하지 않은 리터럴이 있으면 [`OverflowError`](../builtins/exceptions.md#OverflowError "OverflowError") 나 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  *symbol* 인자는 *source*가 문장(`'single'`, 기본값)으로 컴파일되는지, [문장](../glossary.md#term-statement)의 시퀀스(`'exec'`)로 컴파일되는지 또는 [표현식](../glossary.md#term-expression)(`'eval'`)으로 컴파일되는지 결정합니다. 다른 값을 지정하면 [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다.

  참고

  구문 분석기가 source의 끝에 도달하기 전에 성공적인 결과로 구문 분석을 중지하는 것이 가능합니다 (하지만 대체로 그렇지 않습니다); 이 경우, 뒤따르는 기호는 에러를 유발하는 대신 무시 될 수 있습니다. 예를 들어, 백 슬래시 뒤에 두 개의 개행이 오면 그 뒤에 임의의 가비지가 올 수 있습니다. 구문 분석기를 위한 API가 개선되면 이 문제가 해결될 것입니다.

**class codeop.Compile**
  이 클래스의 인스턴스는 내장 함수 [`compile()`](../builtins/functions.md#compile "compile")와 같은 서명의 [`__call__()`](../reference/datamodel.md#object.__call__ "object.__call__") 메서드를 갖지만, 인스턴스가 [`__future__`](__future__.md#module-__future__ "__future__: Future statement definitions") 문을 포함하는 프로그램 텍스트를 컴파일하면 인스턴스가 이를 ‘기억’하고 모든 후속 프로그램 텍스트를 이 문장의 효과 아래에서 컴파일한다는 차이점이 있습니다.

**class codeop.CommandCompiler**
  이 클래스의 인스턴스는 [`compile_command()`](#codeop.compile_command "codeop.compile_command")와 같은 서명의 [`__call__()`](../reference/datamodel.md#object.__call__ "object.__call__") 메서드를 갖습니다; 차이점은, 인스턴스가 [`__future__`](__future__.md#module-__future__ "__future__: Future statement definitions") 문을 포함하는 프로그램 텍스트를 컴파일하면 인스턴스가 이를 ‘기억’하고 모든 후속 프로그램 텍스트를 이 문장의 효과 아래에서 컴파일한다는 것입니다.
