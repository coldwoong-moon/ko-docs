<!-- 원문: https://docs.python.org/3.15/library/sys.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `sys` — 시스템 특정 파라미터와 함수

---

이 모듈은 인터프리터에 의해 사용되거나 유지되는 일부 변수와 인터프리터와 강하게 상호 작용하는 함수에 대한 액세스를 제공합니다. 항상 사용 가능합니다. 명시적으로 달리 언급하지 않는 한, 모든 변수는 읽기 전용입니다.

**sys.abi_info**
  버전 3.15에 추가.

  현재 실행 중인 파이썬 인터프리터의 ABI에 대한 정보를 담은 객체. 단일 기기에 공존할 수 있는 변형 중에서 선택된 특정 인터프리터 빌드를 요구하는 방식으로 CPython ABI에 영향을 주는 정보를 포함해야 합니다. 예를 들어, 기본 OS(리눅스나 윈도우)는 인코딩하지 않지만, 일부 시스템은 32비트와 64비트 빌드를 모두 지원하므로 포인터 크기는 포함합니다. 사용 가능한 항목은 모든 플랫폼에서 같습니다. 예를 들어 *pointer_size*는 64비트 전용 아키텍처에서도 사용할 수 있습니다.

  다음 어트리뷰트를 사용할 수 있습니다:

  **abi_info.pointer_bits**
    비트 단위의 포인터 너비로, 정수이며 `8 * sizeof(void *)`와 동등합니다. 보통 `32`나 `64`입니다.

  **abi_info.free_threaded**
    인터프리터가 [자유 스레딩](../glossary.md#term-free-threading) 지원으로 빌드되었는지를 나타내는 불리언. 이것은 (유닉스에서) [`--disable-gil`](../using/configure.md#cmdoption-disable-gil) `configure` 옵션이 있는지 또는 (윈도우에서) `DisableGil` 속성이 설정되었는지를 반영합니다.

  **abi_info.debug**
    인터프리터가 [디버그 모드](../using/configure.md#debug-build)로 빌드되었는지를 나타내는 불리언. 이것은 (유닉스에서) [`--with-pydebug`](../using/configure.md#cmdoption-with-pydebug) `configure` 옵션이 있는지 또는 (윈도우에서) `Debug` 구성인지를 반영합니다.

  **abi_info.byteorder**
    네이티브 바이트 순서를 나타내는 문자열로, `'big'`이나 `'little'`입니다. 이것은 [`byteorder`](#sys.byteorder "sys.byteorder") 어트리뷰트와 같습니다.

**sys.abiflags**
  표준 `configure` 스크립트를 사용하여 파이썬을 빌드한 POSIX 시스템에서, 이것은 [**PEP 3149**](https://peps.python.org/pep-3149/)에 지정된 ABI 플래그를 포함합니다.

  버전 3.2에 추가.

  버전 3.8에서 변경: 기본 플래그는 빈 문자열이 되었습니다 (pymalloc을 위한 `m` 플래그가 제거되었습니다).

  [가용성](intro.md#availability): Unix.

**sys.addaudithook(*hook*)**
  현재 (서브) 인터프리터의 활성 감사 훅 리스트에 콜러블 *hook*을 추가합니다.

  [`sys.audit()`](#sys.audit "sys.audit") 함수를 통해 감사 이벤트가 발생하면, 각 훅은 추가된 순서대로 이벤트 이름과 인자 튜플로 호출됩니다. [`PySys_AddAuditHook()`](https://docs.python.org/3.15/c-api/sys.html#c.PySys_AddAuditHook "PySys_AddAuditHook")으로 추가된 네이티브 훅이 먼저 호출되고, 현재 (서브) 인터프리터에서 추가된 훅이 뒤따릅니다. 그런 다음 훅은 이벤트를 로그 하거나, 예외를 발생 시켜 연산을 중단하거나, 프로세스를 완전히 종료 할 수 있습니다.

  감사 훅은 주로 파이썬이나 파이썬으로 작성된 라이브러리의 내부 동작이나 달리 관찰할 수 없는 동작에 대한 정보를 수집하기 위한 것임에 유의하세요. 감사 훅은 “샌드박스”를 구현하는 데 적합하지 않습니다. 특히, 악성 코드는 이 함수를 사용하여 추가된 훅을 손쉽게 비활성화하거나 우회할 수 있습니다. 최소한, 보안에 민감한 훅은 런타임을 초기화하기 전에 C API [`PySys_AddAuditHook()`](https://docs.python.org/3.15/c-api/sys.html#c.PySys_AddAuditHook "PySys_AddAuditHook")을 사용하여 추가해야 하며, 임의의 메모리 수정을 허용하는 모듈(가령 [`ctypes`](ctypes.md#module-ctypes "ctypes: A foreign function library for Python."))은 완전히 제거하거나 면밀히 감시해야 합니다.

  [`sys.addaudithook()`](#sys.addaudithook "sys.addaudithook")을 호출하면 스스로 인자 없이 `sys.addaudithook`이라는 이름의 감사 이벤트를 발생시킵니다. 기존 훅에서 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")에서 파생된 예외가 발생하면, 새 훅이 추가되지 않고 예외가 억제됩니다. 결과적으로, 호출자는 기존의 모든 훅을 제어하지 않는 한 훅이 추가되었다고 가정할 수 없습니다.

  CPython이 발생시키는 모든 이벤트에 대해서는 [감사 이벤트 표](audit_events.md#audit-events)를, 원래 디자인 논의는 [**PEP 578**](https://peps.python.org/pep-0578/)을 참조하십시오.

  버전 3.8에 추가.

  버전 3.8.1에서 변경: [`Exception`](../builtins/exceptions.md#Exception "Exception")에서 파생되었지만 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")가 아닌 예외는 더는 억제되지 않습니다.

  추적(tracing)이 활성화되었을 때 ([`settrace()`](#sys.settrace "sys.settrace")를 참조하십시오), 파이썬 훅은 콜러블에 참값으로 설정된 `__cantrace__` 멤버가 있을 때만 추적합니다. 그렇지 않으면, 추적 함수는 훅을 건너뜁니다.

**sys.argv**
  파이썬 스크립트에 전달된 명령 줄 인자 리스트. `argv[0]`은 스크립트 이름입니다 (전체 경로명인지는 운영 체제에 따라 다릅니다). 인터프리터에 [`-c`](../using/cmdline.md#cmdoption-c) 명령 줄 옵션을 사용하여 명령이 실행되었으면, `argv[0]`은 문자열 `'-c'`로 설정됩니다. 파이썬 인터프리터에 스크립트 이름이 전달되지 않으면, `argv[0]`은 빈 문자열입니다.

  표준 입력이나 명령 줄에 제공된 파일 목록을 루핑 하려면, [`fileinput`](fileinput.md#module-fileinput "fileinput: Loop over standard input or a list of files.") 모듈을 참조하십시오.

  [`sys.orig_argv`](#sys.orig_argv "sys.orig_argv")도 참조하세요.

  참고

  유닉스에서, 명령 줄 인자는 OS에서 바이트열로 전달됩니다. 파이썬은 이것들을 파일 시스템 인코딩과 “surrogateescape” 에러 처리기로 디코딩합니다. 원본 바이트열이 필요할 때, `[os.fsencode(arg) for arg in sys.argv]`로 얻을 수 있습니다.

**sys.audit(*event*, args*)**
  활성 감사 훅으로 감사 이벤트를 발생시킵니다. *event*는 이벤트를 식별하는 문자열이고, *args*는 이벤트에 대한 추가 정보를 갖는 선택적 인자를 포함할 수 있습니다. 주어진 이벤트에 대한 인자의 수와 형은 공개된 안정 API로 간주하며 배포 간에 수정되지 않아야 합니다.

  예를 들어, 한 감사 이벤트의 이름은 `os.chdir`입니다. 이 이벤트에는 요청된 새 작업 디렉터리를 포함하는 *path*라는 인자가 하나 있습니다.

  [`sys.audit()`](#sys.audit "sys.audit")는 이벤트 이름과 인자들을 전달하여 기존 감사 훅들을 호출하고, 어떤 훅에서건 발생한 첫 번째 예외를 발생시킵니다. 일반적으로, 예외가 발생하면, 처리되지 않아야 하며 가능한 한 빨리 프로세스를 종료해야 합니다. 이렇게 하면 훅 구현이 특정 이벤트에 반응하는 방법을 결정할 수 있습니다: 단순히 이벤트를 로그 하거나 예외를 발생 시켜 연산을 중단 할 수 있습니다.

  훅은 [`sys.addaudithook()`](#sys.addaudithook "sys.addaudithook")이나 [`PySys_AddAuditHook()`](https://docs.python.org/3.15/c-api/sys.html#c.PySys_AddAuditHook "PySys_AddAuditHook") 함수를 사용하여 추가됩니다.

  이 함수의 네이티브 동등 물은 [`PySys_Audit()`](https://docs.python.org/3.15/c-api/sys.html#c.PySys_Audit "PySys_Audit")입니다. 가능하면 네이티브 함수를 사용하는 것이 좋습니다.

  CPython이 발생시키는 모든 이벤트에 대해서는 [감사 이벤트 표](audit_events.md#audit-events)를 참조하십시오.

  버전 3.8에 추가.

**sys.base_exec_prefix**
  [`exec_prefix`](#sys.exec_prefix "sys.exec_prefix")와 동등하지만, 기본(base) 파이썬 설치를 가리킵니다.

  [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)에서 실행될 때, [`exec_prefix`](#sys.exec_prefix "sys.exec_prefix")는 가상 환경 접두사로 덮어쓰입니다. 반대로 [`base_exec_prefix`](#sys.base_exec_prefix "sys.base_exec_prefix")는 변경되지 않으며, 항상 기본 파이썬 설치를 가리킵니다. 자세한 정보는 [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)를 참조하세요.

  버전 3.3에 추가.

**sys.base_prefix**
  [`prefix`](#sys.prefix "sys.prefix")와 동등하지만, 기본(base) 파이썬 설치를 가리킵니다.

  [가상 환경](venv.md#venv-def)에서 실행될 때, [`prefix`](#sys.prefix "sys.prefix")는 가상 환경 접두사로 덮어쓰입니다. 반대로 [`base_prefix`](#sys.base_prefix "sys.base_prefix")는 변경되지 않으며, 항상 기본 파이썬 설치를 가리킵니다. 자세한 정보는 [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)를 참조하세요.

  버전 3.3에 추가.

**sys.byteorder**
  네이티브 바이트 순서의 표시기. 이는 빅 엔디안(최상위 바이트 먼저) 플랫폼에서 `'big'` 값을, 리틀 엔디안(최하위 바이트 먼저) 플랫폼에서 `'little'`을 갖습니다.

**sys.builtin_module_names**
  이 파이썬 인터프리터로 컴파일된 모든 모듈의 이름을 포함하는 문자열의 튜플. (이 정보는 다른 방법으로는 얻을 수 없습니다 — `modules.keys()`는 임포트 된 모듈만 나열합니다.)

  [`sys.stdlib_module_names`](#sys.stdlib_module_names "sys.stdlib_module_names") 목록도 참조하세요.

**sys.call_tracing(*func*, *args*)**
  추적이 활성화된 동안, `func(*args)`를 호출합니다. 추적 상태가 저장되고, 나중에 복원됩니다. 이것은 체크 포인트에서 디버거에서 호출되어 다른 코드를 재귀적으로 디버깅이나 프로파일링하기 위한 것입니다.

  무한 재귀를 피하고자, [`settrace()`](#sys.settrace "sys.settrace")나 [`setprofile()`](#sys.setprofile "sys.setprofile")로 설정한 추적 함수를 호출하는 동안에는 추적이 일시 중단됩니다. `call_tracing()`은 추적 함수의 명시적인 재귀를 가능하게 합니다.

**sys.copyright**
  파이썬 인터프리터와 관련된 저작권이 포함된 문자열.

**sys._clear_type_cache()**
  내부 형 캐시를 지웁니다. 형 캐시는 어트리뷰트와 메서드 조회 속도를 높이는 데 사용됩니다. 참조 누수 디버깅 중에 불필요한 참조를 제거하기 위해서 *만* 이 함수를 사용하십시오.

  이 함수는 내부와 특수 목적으로만 사용해야 합니다.

  버전 3.13부터 폐지됨: 대신 더 일반적인 [`_clear_internal_caches()`](#sys._clear_internal_caches "sys._clear_internal_caches") 함수를 사용하세요.

**sys._clear_internal_caches()**
  성능과 관련된 모든 내부 캐시를 지웁니다. *오직* 누수를 찾을 때 불필요한 참조와 메모리 블록을 해제하는 용도로만 이 함수를 사용하세요.

  버전 3.13에 추가.

**sys._current_frames()**
  함수가 호출될 때 각 스레드의 식별자를 해당 스레드에서 현재 활성화된 최상위 스택 프레임에 매핑하는 딕셔너리를 반환합니다. [`traceback`](traceback.md#module-traceback "traceback: Print or retrieve a stack traceback.") 모듈의 함수는 이러한 프레임을 주면 호출 스택을 빌드할 수 있음에 유의하십시오.

  이것은 교착 상태 디버깅에 가장 유용합니다: 이 함수는 교착 상태에 빠진 스레드의 협력을 필요로하지 않으며, 이러한 스레드의 호출 스택은 교착 상태를 유지하는 한 고정됩니다. 교착 상태가 아닌 스레드에 대해 반환된 프레임은 호출하는 코드가 프레임을 검사할 때까지 해당 스레드의 현재 활동과 관련이 없을 수 있습니다.

  이 함수는 내부와 특수 목적으로만 사용해야 합니다.

  인자 없이 [감사 이벤트](#auditing) `sys._current_frames`를 발생시킵니다.

**sys._current_exceptions()**
  함수가 호출될 때 각 스레드의 식별자를 해당 스레드에서 현재 활성화된 최상위 예외에 매핑하는 딕셔너리를 반환합니다. 스레드가 현재 예외를 처리하고 있지 않으면, 결과 딕셔너리에 포함되지 않습니다.

  이것은 통계적 프로파일링에 가장 유용합니다.

  이 함수는 내부와 특수 목적으로만 사용해야 합니다.

  인자 없이 [감사 이벤트](#auditing) `sys._current_exceptions`를 발생시킵니다.

  버전 3.12에서 변경: 이제 딕셔너리의 각 값은 `sys.exc_info()`가 반환하는 3-튜플이 아니라 단일 예외 인스턴스입니다.

**sys.breakpointhook()**
  이 훅 함수는 내장 [`breakpoint()`](../builtins/functions.md#breakpoint "breakpoint")에 의해 호출됩니다. 기본적으로, [`pdb`](pdb.md#module-pdb "pdb: The Python debugger for interactive interpreters.") 디버거로 떨어뜨리지만, 다른 함수로 설정하여 사용할 디버거를 선택할 수 있습니다.

  이 함수의 서명은 무엇을 호출하는지에 따라 다릅니다. 예를 들어, 기본 연결(예를 들어 `pdb.set_trace()`)은 인자를 기대하지 않지만, 추가 인자(위치 및/또는 키워드)를 기대하는 함수에 연결할 수 있습니다. 내장 `breakpoint()` 함수는 자신의 `*args`와 `**kws`를 그대로 전달합니다. `breakpointhook()`이 반환하는 것은 무엇이든 `breakpoint()`에서 반환됩니다.

  기본 구현은 먼저 환경 변수 [`PYTHONBREAKPOINT`](../using/cmdline.md#envvar-PYTHONBREAKPOINT)를 참조합니다. 이것이 `"0"`으로 설정되면, 이 함수는 즉시 반환합니다; 즉, 아무런 일도 하지 않습니다. 환경 변수가 설정되지 않거나 빈 문자열로 설정되면, `pdb.set_trace()`가 호출됩니다. 그렇지 않으면 이 변수는 파이썬의 점으로 표현한 임포트 표기법(예를 들어 `package.subpackage.module.function`)을 사용하여 실행할 함수의 이름을 지정해야 합니다. 이 경우, `package.subpackage.module`이 임포트 되고 결과 모듈에는 `function()`이라는 이름의 콜러블이 있어야 합니다. 이것이 `*args` 및 `**kws`를 전달하여 실행되며, `function()`이 반환하는 것을 `sys.breakpointhook()`이 내장 [`breakpoint()`](../builtins/functions.md#breakpoint "breakpoint") 함수로 반환합니다.

  [`PYTHONBREAKPOINT`](../using/cmdline.md#envvar-PYTHONBREAKPOINT)로 이름이 지정된 콜러블을 임포트 하는 도중에 문제가 발생하면, [`RuntimeWarning`](../builtins/exceptions.md#RuntimeWarning "RuntimeWarning")이 보고되고 중단점은 무시됨에 유의하십시오.

  또한 `sys.breakpointhook()`이 프로그래밍 방식으로 재정의되면, [`PYTHONBREAKPOINT`](../using/cmdline.md#envvar-PYTHONBREAKPOINT)는 참조되지 *않음*에 유의하십시오.

  버전 3.7에 추가.

**sys._debugmallocstats()**
  CPython의 메모리 할당자 상태에 대한 저수준 정보를 stderr에 인쇄합니다.

  파이썬이 [디버그 모드로 빌드](../using/configure.md#debug-build)되었으면 ([`configure --with-pydebug option`](../using/configure.md#cmdoption-with-pydebug)), 값비싼 내부 일관성 검사도 수행합니다.

  버전 3.3에 추가.

  이 함수는 CPython 전용입니다. 정확한 출력 형식은 여기에 정의되어 있지 않으며, 변경될 수 있습니다.

**sys.dllhandle**
  파이썬 DLL의 핸들을 지정하는 정수.

  [가용성](intro.md#availability): Windows.

**sys.displayhook(*value*)**
  *value*가 `None`이 아니면, 이 함수는 `repr(value)`를 `sys.stdout`으로 인쇄하고, *value*를 `builtins._`에 저장합니다. `repr(value)`를 `sys.stdout.errors` 에러 처리기(아마도 `'strict'`)로 `sys.stdout.encoding`으로 인코딩할 수 없으면, `'backslashreplace'` 에러 처리기를 사용하여 `sys.stdout.encoding`으로 인코딩합니다.

  `sys.displayhook`은 대화형 파이썬 세션에서 입력한 [표현식](../glossary.md#term-expression)을 평가한 결과에 대해 호출됩니다. `sys.displayhook`에 다른 1-인자 함수를 대입하여 이러한 값의 표시를 사용자 정의할 수 있습니다.

  의사 코드:

  ```python
  def displayhook(value):
      if value is None:
          return
      # 재귀를 방지하기 위해 '_' 를 None으로 설정합니다
      builtins._ = None
      text = repr(value)
      try:
          sys.stdout.write(text)
      except UnicodeEncodeError:
          bytes = text.encode(sys.stdout.encoding, 'backslashreplace')
          if hasattr(sys.stdout, 'buffer'):
              sys.stdout.buffer.write(bytes)
          else:
              text = bytes.decode(sys.stdout.encoding, 'strict')
              sys.stdout.write(text)
      sys.stdout.write("\n")
      builtins._ = value
  ```

  버전 3.2에서 변경: [`UnicodeEncodeError`](../builtins/exceptions.md#UnicodeEncodeError "UnicodeEncodeError") 에 `'backslashreplace'` 에러 처리기를 사용합니다.

**sys.dont_write_bytecode**
  이것이 참이면, 파이썬은 소스 모듈을 임포트 할 때 `.pyc` 파일을 쓰려고 하지 않습니다. 이 값은 [`-B`](../using/cmdline.md#cmdoption-B) 명령 줄 옵션과 [`PYTHONDONTWRITEBYTECODE`](../using/cmdline.md#envvar-PYTHONDONTWRITEBYTECODE) 환경 변수에 따라 초기에 `True`나 `False`로 설정되지만, 바이트 코드 파일 생성을 제어하기 위해 직접 설정할 수 있습니다.

**sys._emscripten_info**
  *wasm32-emscripten* 플랫폼의 환경에 대한 정보를 담고 있는 [네임드 튜플](../glossary.md#term-named-tuple). 이 네임드 튜플은 잠정적이며 향후 변경될 수 있습니다.

  **_emscripten_info.emscripten_version**
    정수의 튜플로 된 Emscripten 버전 (주, 부, 마이크로), 예를 들어 `(3, 1, 8)`.

  **_emscripten_info.runtime**
    런타임 문자열, 예를 들어 브라우저 사용자 에이전트, `'Node.js v14.18.2'` 또는 `'UNKNOWN'`.

  **_emscripten_info.pthreads**
    파이썬이 Emscripten pthreads 지원으로 컴파일되었으면 `True`.

  **_emscripten_info.shared_memory**
    파이썬이 공유 메모리 지원으로 컴파일되었으면 `True`.

  [가용성](intro.md#availability): Emscripten.

  버전 3.11에 추가.

**sys.pycache_prefix**
  이것이 설정되면 (`None`이 아니면), 파이썬은 바이트 코드 캐시 `.pyc` 파일을 소스 코드 트리의 `__pycache__` 디렉터리가 아니라, 이 디렉터리를 루트로 하는 병렬 디렉터리 트리에 씁니다 (그리고 그곳에서 읽습니다). 소스 코드 트리의 모든 `__pycache__` 디렉터리는 무시되고 새 `.pyc` 파일이 이 디렉터리 내에 기록됩니다. 따라서 [`compileall`](compileall.md#module-compileall "compileall: Tools for byte-compiling all Python source files in a directory tree.")을 사전 빌드 단계로 사용한다면, 실행 시간에 사용할 같은 pycache 접두어(있다면)로 실행해야 합니다.

  상대 경로는 현재 작업 디렉터리를 기준으로 해석됩니다.

  이 값은 초기에 [`-X`](../using/cmdline.md#cmdoption-X) `pycache_prefix=PATH` 명령 줄 옵션이나 [`PYTHONPYCACHEPREFIX`](../using/cmdline.md#envvar-PYTHONPYCACHEPREFIX) 환경 변수(명령 줄이 우선합니다)의 값을 기반으로 설정됩니다. 둘 다 설정되지 않으면, `None`입니다.

  버전 3.8에 추가.

**sys.excepthook(*type*, *value*, *traceback*)**
  이 함수는 주어진 트레이스백(traceback)과 예외를 `sys.stderr`에 인쇄합니다.

  [`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit") 이외의 예외가 발생하고 잡히지 않을 때, 인터프리터는 세 인자, 예외 클래스, 예외 인스턴스 및 트레이스백 객체로 `sys.excepthook`을 호출합니다. 대화식 세션에서는 제어가 프롬프트로 반환되기 직전에 일어납니다; 파이썬 프로그램에서는 프로그램이 종료되기 직전에 일어납니다. 이러한 최상위 예외 처리는 `sys.excepthook`에 다른 3-인자 함수를 대입하여 사용자 정의할 수 있습니다.

  잡히지 않은 예외가 발생할 때 인자 `hook`, `type`, `value`, `traceback`로 감사 이벤트 `sys.excepthook`을 발생시킵니다. 아무런 훅도 설정되지 않았으면, `hook`은 `None` 일 수 있습니다. 훅이 [`RuntimeError`](../builtins/exceptions.md#RuntimeError "RuntimeError")에서 파생된 예외를 발생시키면 훅 호출이 억제됩니다. 그렇지 않으면, 감사 훅 예외는 발생시킬 수 없는 것(unraisable)으로 보고되고 `sys.excepthook`이 호출됩니다.

  더 보기

  [`sys.unraisablehook()`](#sys.unraisablehook "sys.unraisablehook") 함수는 발생시킬 수 없는 예외(unraisable exception)를 다루고 [`threading.excepthook()`](threading.md#threading.excepthook "threading.excepthook") 함수는 [`threading.Thread.run()`](threading.md#threading.Thread.run "threading.Thread.run")이 발생시킨 예외를 다룹니다.

**sys.__breakpointhook__**

**sys.__displayhook__**

**sys.__excepthook__**

**sys.__unraisablehook__**
  이러한 객체는 프로그램 시작 시 `breakpointhook`, `displayhook`, `excepthook` 및 `unraisablehook` 의 원래 값을 포함합니다. `breakpointhook`, `displayhook` 및 `excepthook`, `unraisablehook` 이 파손되거나 대체 객체로 교체될 때 복원 할 수 있도록 저장됩니다.

  버전 3.7에 추가: __breakpointhook__

  버전 3.8에 추가: __unraisablehook__

**sys.exception()**
  이 함수는 예외 처리기(가령 `except`나 `except*` 절)가 실행되는 동안 호출되면, 이 처리기가 잡은 예외 인스턴스를 반환합니다. 예외 처리기가 서로 중첩되어 있으면, 가장 안쪽의 처리기가 처리하는 예외에만 액세스할 수 있습니다.

  실행 중인 예외 처리기가 없으면, 이 함수는 `None`을 반환합니다.

  버전 3.11에 추가.

**sys.exc_info()**
  이 함수는 처리 중인 예외의 구식 표현을 반환합니다. 예외 `e`가 현재 처리 중이면 (그래서 [`exception()`](#sys.exception "sys.exception")이 `e`를 반환한다면), [`exc_info()`](#sys.exc_info "sys.exc_info")는 튜플 `(type(e), e, e.__traceback__)`를 반환합니다. 즉, 예외의 형([`BaseException`](../builtins/exceptions.md#BaseException "BaseException")의 서브 클래스), 예외 자체, 그리고 일반적으로 예외가 마지막으로 발생한 지점의 호출 스택을 캡슐화하는 [트레이스백 객체](../reference/datamodel.md#traceback-objects)를 담은 튜플입니다.

  스택의 어디에서도 예외가 처리되고 있지 않으면, 이 함수는 세 개의 `None` 값을 담은 튜플을 반환합니다.

  버전 3.11에서 변경: 이제 `type`과 `traceback` 필드는 `value`(예외 인스턴스)에서 파생되므로, 예외가 처리되는 동안 수정되면 변경 사항이 이후의 [`exc_info()`](#sys.exc_info "sys.exc_info") 호출 결과에 반영됩니다.

**sys.exec_prefix**
  플랫폼 특정 파이썬 파일이 설치되는 사이트 특정 디렉터리 접두사를 제공하는 문자열; 기본적으로, 이것은 `'/usr/local'`이기도 합니다. **configure** 스크립트에 `--exec-prefix` 인자를 사용하여 빌드 시 설정할 수 있습니다. 구체적으로, 모든 구성 파일(예를 들어 `pyconfig.h` 헤더 파일)은 디렉터리 `exec_prefix/lib/pythonX.Y/config`에 설치되고, 공유 라이브러리 모듈은 `exec_prefix/lib/pythonX.Y/lib-dynload`에 설치됩니다. 여기서 *X.Y*는 파이썬의 버전 번호입니다, 예를 들어 `3.2`.

  참고

  [가상 환경](venv.md#venv-def)이 적용 중이면, 이 [`exec_prefix`](#sys.exec_prefix "sys.exec_prefix")는 가상 환경을 가리킵니다. 파이썬 설치에 대한 값은 여전히 [`base_exec_prefix`](#sys.base_exec_prefix "sys.base_exec_prefix")를 통해 사용할 수 있습니다. 자세한 정보는 [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)를 참조하세요.

  버전 3.14에서 변경: [가상 환경](venv.md#venv-def)에서 실행될 때, 이제 [`prefix`](#sys.prefix "sys.prefix")와 [`exec_prefix`](#sys.exec_prefix "sys.exec_prefix")는 [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 대신 [경로 초기화](sys_path_init.md#sys-path-init)에 의해 가상 환경 접두사로 설정됩니다. 이는 `site`가 비활성화된 경우([`-S`](../using/cmdline.md#cmdoption-S))에도 `prefix`와 `exec_prefix`가 항상 가상 환경을 가리킨다는 의미입니다.

**sys.executable**
  의미가 있는 시스템에서, 파이썬 인터프리터를 위한 실행 바이너리의 절대 경로를 제공하는 문자열. 파이썬이 실행 파일의 실제 경로를 검색할 수 없으면, [`sys.executable`](#sys.executable "sys.executable")은 빈 문자열이거나 `None`입니다.

**sys.exit([*arg*])**
  인터프리터를 종료하려는 의도를 알리는 [`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit") 예외를 발생시킵니다.

  선택적 인자 *arg*는 종료 상태를 나타내는 정수(기본값은 0)이거나 다른 형의 객체일 수 있습니다. 정수이면, 셸 등은 0을 “성공적인 종료”로 간주하고 0이 아닌 값을 “비정상 종료”로 간주합니다. 대부분의 시스템에서는 0~127 범위에 있어야 하며, 그렇지 않으면 정의되지 않은 결과를 만듭니다. 일부 시스템에는 특정 종료 코드에 특정 의미를 지정하는 규칙이 있지만, 일반적으로 잘 발달되어 있지 않습니다. 유닉스 프로그램은 일반적으로 명령 줄 문법 에러에는 2를, 다른 모든 종류의 에러에는 1을 사용합니다. 다른 형의 객체가 전달되면, `None`은 0을 전달하는 것과 동등하고, 다른 모든 객체는 [`stderr`](#sys.stderr "sys.stderr")로 인쇄되며 종료 코드 1을 만듭니다. 특히, `sys.exit("some error message")`는 에러가 발생했을 때 프로그램을 빠르게 종료하는 방법입니다.

  [`exit()`](#sys.exit "sys.exit")는 궁극적으로 예외를 발생시킬 “뿐”이므로, 메인 스레드에서 호출되고 예외를 가로채지 않는 경우에만 프로세스를 종료합니다. [`try`](../reference/compound_stmts.md#try) 문의 [`finally`](../reference/compound_stmts.md#finally) 절로 지정된 정리 동작은 존중되며, 바깥 수준에서 종료 시도를 가로챌 수도 있습니다.

  버전 3.6에서 변경: 파이썬 인터프리터가 [`SystemExit`](../builtins/exceptions.md#SystemExit "SystemExit")를 잡은 후 정리할 때 에러가 발생하면 (가령 표준 스트림에 버퍼링 된 데이터를 플러시할 때의 에러), 종료 상태가 120으로 변경됩니다.

**sys.flags**
  [네임드 튜플](../glossary.md#term-named-tuple) *flags*는 명령 줄 플래그의 상태를 노출합니다. 플래그는 인덱스가 아니라 이름으로만 액세스해야 합니다. 어트리뷰트는 읽기 전용입니다.

  |  |  |
  | --- | --- |
  | **flags.debug** | [`-d`](../using/cmdline.md#cmdoption-d) |
  | **flags.inspect** | [`-i`](../using/cmdline.md#cmdoption-i) |
  | **flags.interactive** | [`-i`](../using/cmdline.md#cmdoption-i) |
  | **flags.isolated** | [`-I`](../using/cmdline.md#cmdoption-I) |
  | **flags.optimize** | [`-O`](../using/cmdline.md#cmdoption-O) 또는 [`-OO`](../using/cmdline.md#cmdoption-OO) |
  | **flags.dont_write_bytecode** | [`-B`](../using/cmdline.md#cmdoption-B) |
  | **flags.no_user_site** | [`-s`](../using/cmdline.md#cmdoption-s) |
  | **flags.no_site** | [`-S`](../using/cmdline.md#cmdoption-S) |
  | **flags.ignore_environment** | [`-E`](../using/cmdline.md#cmdoption-E) |
  | **flags.verbose** | [`-v`](../using/cmdline.md#cmdoption-v) |
  | **flags.bytes_warning** | [`-b`](../using/cmdline.md#cmdoption-b) |
  | **flags.quiet** | [`-q`](../using/cmdline.md#cmdoption-q) |
  | **flags.hash_randomization** | [`-R`](../using/cmdline.md#cmdoption-R) |
  | **flags.dev_mode** | [`-X dev`](../using/cmdline.md#cmdoption-X) ([파이썬 개발 모드](devmode.md#devmode)) |
  | **flags.utf8_mode** | [`-X utf8`](../using/cmdline.md#cmdoption-X) |
  | **flags.safe_path** | [`-P`](../using/cmdline.md#cmdoption-P) |
  | **flags.int_max_str_digits** | [`-X int_max_str_digits`](../using/cmdline.md#cmdoption-X) ([정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)) |
  | **flags.warn_default_encoding** | [`-X warn_default_encoding`](../using/cmdline.md#cmdoption-X) |
  | **flags.gil** | [`-X gil`](../using/cmdline.md#cmdoption-X)과 [`PYTHON_GIL`](../using/cmdline.md#envvar-PYTHON_GIL) |
  | **flags.thread_inherit_context** | [`-X thread_inherit_context`](../using/cmdline.md#cmdoption-X)와 [`PYTHON_THREAD_INHERIT_CONTEXT`](../using/cmdline.md#envvar-PYTHON_THREAD_INHERIT_CONTEXT) |
  | **flags.context_aware_warnings** | [`-X context_aware_warnings`](../using/cmdline.md#cmdoption-X)와 [`PYTHON_CONTEXT_AWARE_WARNINGS`](../using/cmdline.md#envvar-PYTHON_CONTEXT_AWARE_WARNINGS) |
  | **flags.lazy_imports** | [`-X lazy_imports`](../using/cmdline.md#cmdoption-X)와 [`PYTHON_LAZY_IMPORTS`](../using/cmdline.md#envvar-PYTHON_LAZY_IMPORTS) (`all`이면 `1`, 그렇지 않으면 `-1`. [`set_lazy_imports()`](#sys.set_lazy_imports "sys.set_lazy_imports")로 변경되지 않습니다) |

  버전 3.2에서 변경: 새로운 [`-q`](../using/cmdline.md#cmdoption-q) 플래그에 대한 `quiet` 어트리뷰트가 추가되었습니다.

  버전 3.2.3에 추가: `hash_randomization` 어트리뷰트.

  버전 3.3에서 변경: 사용되지 않는 `division_warning` 어트리뷰트를 제거했습니다.

  버전 3.4에서 변경: [`-I`](../using/cmdline.md#cmdoption-I) `isolated` 플래그에 대한 `isolated` 어트리뷰트가 추가되었습니다.

  버전 3.7에서 변경: 새로운 [파이썬 개발자 모드](devmode.md#devmode)에 대한 `dev_mode` 어트리뷰트와 새로운 [`-X`](../using/cmdline.md#cmdoption-X) `utf8` 플래그에 대한 `utf8_mode` 어트리뷰트가 추가되었습니다.

  버전 3.10에서 변경: [`-X`](../using/cmdline.md#cmdoption-X) `warn_default_encoding` 플래그에 대한 `warn_default_encoding` 어트리뷰트가 추가되었습니다.

  버전 3.11에서 변경: [`-P`](../using/cmdline.md#cmdoption-P) 옵션 대한 `safe_path` 어트리뷰트가 추가되었습니다.

  버전 3.11에서 변경: `int_max_str_digits` 어트리뷰트가 추가되었습니다.

  버전 3.13에서 변경: `gil` 어트리뷰트가 추가되었습니다.

  버전 3.14에서 변경: `thread_inherit_context` 어트리뷰트가 추가되었습니다.

  버전 3.14에서 변경: `context_aware_warnings` 어트리뷰트가 추가되었습니다.

  버전 3.15에서 변경: `lazy_imports` 어트리뷰트가 추가되었습니다.

**sys.float_info**
  float 형에 대한 정보를 담은 [네임드 튜플](../glossary.md#term-named-tuple). 정밀도와 내부 표현에 대한 저수준 정보를 포함합니다. 값은 ‘C’ 프로그래밍 언어의 표준 헤더 파일 `float.h`에 정의된 다양한 부동 소수점 상수에 해당합니다; 자세한 내용은 1999 ISO/IEC C 표준 [[C99]](#c99) 의 섹션 5.2.4.2.2 ‘Characteristics of floating types’를 참조하십시오.

  `float_info` [네임드 튜플](../glossary.md#term-named-tuple)의 어트리뷰트

  | 어트리뷰트 | float.h 매크로 | 설명 |
  | --- | --- | --- |
  | **float_info.epsilon** | `DBL_EPSILON` | 1.0과 부동 소수점으로 표현할 수 있는 1.0보다 큰 최솟값의 차이.  [`math.ulp()`](math.md#math.ulp "math.ulp")도 참조하십시오. |
  | **float_info.dig** | `DBL_DIG` | 부동 소수점으로 충실하게 표현할 수 있는 최대 십진 숫자의 개수; 아래를 참조하십시오. |
  | **float_info.mant_dig** | `DBL_MANT_DIG` | float 정밀도: float의 유효 숫자에서 기본-`radix` 자릿수. |
  | **float_info.max** | `DBL_MAX` | 최대 표현 가능한 양의 유한 float. |
  | **float_info.max_exp** | `DBL_MAX_EXP` | `radix**(e-1)` 이 표현 가능한 유한 float가 되도록 하는 최대 정수 *e*. |
  | **float_info.max_10_exp** | `DBL_MAX_10_EXP` | `10**e`가 표현 가능한 유한 float의 범위에 있도록 하는 최대 정수 *e*. |
  | **float_info.min** | `DBL_MIN` | 최소 표현 가능한 양의(positive) *정규화된* float.  [`math.ulp(0.0)`](math.md#math.ulp "math.ulp")를 사용하여 가장 작은 양의 *정규화되지 않은(denormalized)* 표현 가능한 float를 얻습니다. |
  | **float_info.min_exp** | `DBL_MIN_EXP` | `radix**(e-1)` 이 정규화된 float가 되도록 하는 최소 정수 *e*. |
  | **float_info.min_10_exp** | `DBL_MIN_10_EXP` | `10**e`가 정규화된 float가 되도록 하는 최소 정수 *e*. |
  | **float_info.radix** | `FLT_RADIX` | 지수 표현의 기수. |
  | **float_info.rounds** | `FLT_ROUNDS` | 부동 소수점 산술을 위한 자리 올림 모드를 나타내는 정수. 이는 인터프리터 시작 시 시스템 `FLT_ROUNDS` 매크로의 값을 반영합니다:   - `-1`: 결정할 수 없음 - `0`: 0 쪽으로 - `1`: 가장 가까운 쪽으로 - `2`: 양의 무한대 쪽으로 - `3`: 음의 무한대 쪽으로   `FLT_ROUNDS`의 다른 모든 값은 구현에서 정의한 반올림 동작을 나타냅니다. |

  [`sys.float_info.dig`](#sys.float_info.dig "sys.float_info.dig") 어트리뷰트는 추가 설명이 필요합니다. `s`가 최대 `sys.float_info.dig` 유효 숫자를 가진 십진수를 나타내는 문자열이면, `s`를 float로 변환한 후 다시 역변환하면 같은 십진수 값을 나타내는 문자열이 복구됩니다:

  ```python
  >>> import sys
  >>> sys.float_info.dig
  15
  >>> s = '3.14159265358979'    # 15개의 유효 숫자가 있는 십진수 문자열
  >>> format(float(s), '.15g')  # float로 변환 후 되돌립니다 -> 같은 값
  '3.14159265358979'
  ```

  그러나 유효 숫자가 [`sys.float_info.dig`](#sys.float_info.dig "sys.float_info.dig")보다 많은 문자열의 경우, 항상 그렇지는 않습니다:

  ```python
  >>> s = '9876543211234567'    # 16개의 유효 숫자는 너무 많습니다!
  >>> format(float(s), '.16g')  # 변환은 값을 바꿉니다
  '9876543211234568'
  ```

**sys.float_repr_style**
  [`repr()`](../builtins/functions.md#repr "repr") 함수가 float에 대해 작동하는 방식을 나타내는 문자열. 문자열이 `'short'` 값을 가지면, 유한 float `x`의 경우, `repr(x)`는 `float(repr(x)) == x` 속성을 유지하는 짧은 문자열을 생성하는 것을 목표로 합니다. 이것은 파이썬 3.1 이상에서 일반적인 동작입니다. 그렇지 않으면, `float_repr_style`은 `'legacy'` 값을 가지며 `repr(x)`는 3.1 이전의 파이썬 버전에서와 같은 방식으로 작동합니다.

  버전 3.1에 추가.

**sys.getallocatedblocks()**
  크기에 상관없이, 인터프리터가 현재 할당한 메모리 블록 수를 반환합니다. 이 함수는 주로 메모리 누수를 추적하고 디버깅하는 데 유용합니다. 인터프리터의 내부 캐시로 인해, 결과는 호출마다 다를 수 있습니다; 보다 예측 가능한 결과를 얻으려면 [`_clear_internal_caches()`](#sys._clear_internal_caches "sys._clear_internal_caches")와 [`gc.collect()`](gc.md#gc.collect "gc.collect")를 호출해야 할 수도 있습니다.

  파이썬 빌드나 구현이 이 정보를 합리적으로 계산할 수 없으면, [`getallocatedblocks()`](#sys.getallocatedblocks "sys.getallocatedblocks")는 대신 0을 반환할 수 있습니다.

  버전 3.4에 추가.

**sys.getunicodeinternedsize()**
  인턴(intern)된 유니코드 객체의 수를 반환합니다.

  버전 3.12에 추가.

**sys.getandroidapilevel()**
  파이썬이 빌드된 대상 안드로이드 API 수준의 주 구성 요소를 정수로 반환합니다. 실행 시간 버전 정보는 [`platform.android_ver()`](platform.md#platform.android_ver "platform.android_ver")를 참조하세요.

  [가용성](intro.md#availability): Android.

  버전 3.7에 추가.

**sys.getdefaultencoding()**
  `'utf-8'`을 반환합니다. [`str.encode()`](../builtins/stdtypes.md#str.encode "str.encode") 같은 메서드에서 사용되는, 기본 문자열 인코딩의 이름입니다.

**sys.getdlopenflags()**
  `dlopen()` 호출에 사용되는 플래그의 현재 값을 반환합니다. 플래그 값의 기호 이름은 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈에서 찾을 수 있습니다 (`RTLD_xxx` 상수, 예를 들어 [`os.RTLD_LAZY`](os.md#os.RTLD_LAZY "os.RTLD_LAZY")).

  [가용성](intro.md#availability): Unix.

**sys.getfilesystemencoding()**
  [파일 시스템 인코딩](../glossary.md#term-filesystem-encoding-and-error-handler)을 가져옵니다. 이것은 유니코드 파일 이름과 바이트열 파일 이름 간의 변환을 위해 파일 시스템 에러 처리기와 함께 사용되는 인코딩입니다. 파일 시스템 에러 처리기는 [`getfilesystemencodeerrors()`](#sys.getfilesystemencodeerrors "sys.getfilesystemencodeerrors")에서 반환됩니다.

  최상의 호환성을 위해, 파일명을 바이트열로 나타내는 것도 지원되지만, 모든 경우에 파일명에 str을 사용해야 합니다. 파일명을 받아들이거나 반환하는 함수는 str이나 bytes를 지원하고 내부적으로 시스템의 선호되는 표현으로 변환해야 합니다.

  올바른 인코딩과 에러 모드를 사용하려면 [`os.fsencode()`](os.md#os.fsencode "os.fsencode")와 [`os.fsdecode()`](os.md#os.fsdecode "os.fsdecode")를 사용해야 합니다.

  [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)는 파이썬이 시작할 때 [`PyConfig_Read()`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig_Read "PyConfig_Read") 함수가 구성합니다. [`PyConfig`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig "PyConfig")의 [`filesystem_encoding`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_encoding "PyConfig.filesystem_encoding")과 [`filesystem_errors`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_errors "PyConfig.filesystem_errors") 멤버를 참조하세요.

  버전 3.2에서 변경: [`getfilesystemencoding()`](#sys.getfilesystemencoding "sys.getfilesystemencoding") 결과는 더는 `None`일 수 없습니다.

  버전 3.6에서 변경: 윈도우는 더는 `'mbcs'`를 반환한다고 보장하지 않습니다. 자세한 정보는 [**PEP 529**](https://peps.python.org/pep-0529/)와 [`_enablelegacywindowsfsencoding()`](#sys._enablelegacywindowsfsencoding "sys._enablelegacywindowsfsencoding")를 참조하십시오.

  버전 3.7에서 변경: [파이썬 UTF-8 모드](os.md#utf8-mode)가 활성화되어 있으면 `'utf-8'`을 반환합니다.

**sys.getfilesystemencodeerrors()**
  [파일시스템 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)를 얻습니다: 유니코드 파일명과 바이트열 파일명 사이를 변환하는 파일시스템 인코딩과 함께 사용되는 에러 처리기. 파일시스템 인코딩은 [`getfilesystemencoding()`](#sys.getfilesystemencoding "sys.getfilesystemencoding") 에서 반환됩니다.

  올바른 인코딩과 에러 모드를 사용하려면 [`os.fsencode()`](os.md#os.fsencode "os.fsencode")와 [`os.fsdecode()`](os.md#os.fsdecode "os.fsdecode")를 사용해야 합니다.

  [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)는 파이썬이 시작할 때 [`PyConfig_Read()`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig_Read "PyConfig_Read") 함수가 구성합니다. [`PyConfig`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig "PyConfig")의 [`filesystem_encoding`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_encoding "PyConfig.filesystem_encoding")과 [`filesystem_errors`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.filesystem_errors "PyConfig.filesystem_errors") 멤버를 참조하세요.

  버전 3.6에 추가.

**sys.get_int_max_str_digits()**
  [정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)의 현재 값을 반환합니다. [`set_int_max_str_digits()`](#sys.set_int_max_str_digits "sys.set_int_max_str_digits")도 참조하세요.

  버전 3.11에 추가.

**sys.get_lazy_imports()**
  현재 지연 임포트 모드를 문자열로 반환합니다.

  - `"normal"`: [`lazy`](../reference/simple_stmts.md#lazy)와 [`module.__lazy_modules__`](../reference/datamodel.md#module.__lazy_modules__ "module.__lazy_modules__")를 존중합니다. 이것이 기본 모드입니다.
  - `"all"`: 대상이 될 수 있는 모든 모듈 스코프 임포트를 잠재적으로 지연시킵니다.

  [`set_lazy_imports()`](#sys.set_lazy_imports "sys.set_lazy_imports")와 [지연 임포트](../reference/simple_stmts.md#lazy-imports)도 참조하세요.

  버전 3.15에 추가.

**sys.get_lazy_imports_filter()**
  현재 지연 임포트 필터 함수를 반환하거나, 필터가 설정되어 있지 않으면 `None`을 반환합니다.

  필터 함수는 잠재적으로 지연될 수 있는 모든 임포트에 대해 호출되어, 실제로 지연되어야 하는지를 결정합니다. 필터 함수 서명에 대한 자세한 내용은 [`set_lazy_imports_filter()`](#sys.set_lazy_imports_filter "sys.set_lazy_imports_filter")를 참조하세요.

  버전 3.15에 추가.

**sys.getrefcount(*object*)**
  *object*의 참조 횟수를 반환합니다. 반환된 수는 일반적으로 예상보다 1이 높습니다. [`getrefcount()`](#sys.getrefcount "sys.getrefcount")에 대한 인자로서의 (임시) 참조를 포함하기 때문입니다.

  반환된 값은 객체에 대한 참조가 실제로 몇 개 유지되고 있는지를 실제로 반영하지 않을 수 있음에 유의하세요. 예를 들어, 일부 객체는 [불멸](../glossary.md#term-immortal)이며 실제 참조 수를 반영하지 않는 매우 높은 참조 횟수를 갖습니다. 따라서, 0이나 1 이외의 값에 대해서는 반환된 값이 정확하다고 의존하지 마세요.

  참조 횟수가 큰 [불멸](../glossary.md#term-immortal) 객체는 [`_is_immortal()`](#sys._is_immortal "sys._is_immortal")을 통해 식별할 수 있습니다.

  버전 3.12에서 변경: 불멸 객체는 객체에 대한 실제 참조 수와 일치하지 않는 매우 큰 참조 횟수를 갖습니다.

**sys.getrecursionlimit()**
  파이썬 인터프리터 스택의 최대 깊이인, 재귀 한계의 현재 값을 반환합니다. 이 제한은 무한 재귀로 인해 C 스택의 오버플로가 발생하고 파이썬이 충돌하는 것을 방지합니다. [`setrecursionlimit()`](#sys.setrecursionlimit "sys.setrecursionlimit")로 설정할 수 있습니다.

**sys.getsizeof(*object*[, *default*])**
  객체의 크기를 바이트 단위로 반환합니다. 객체는 모든 형의 객체일 수 있습니다. 모든 내장 객체는 올바른 결과를 반환하지만, 구현 특정이기 때문에 제삼자 확장에서도 그렇다고 보장할 수는 없습니다.

  객체에 직접 기여한 메모리 소비만 포함하며, 이 객체가 참조하는 객체의 메모리 소비는 따지지 않습니다.

  주어진 경우, 객체가 크기를 조회하는 수단을 제공하지 않으면 *default*가 반환됩니다. 그렇지 않으면 [`TypeError`](../builtins/exceptions.md#TypeError "TypeError")가 발생합니다.

  [`getsizeof()`](#sys.getsizeof "sys.getsizeof")는 객체의 `__sizeof__` 메서드를 호출하고 객체가 가비지 수거기에 의해 관리되면 추가 가비지 수거기 오버헤드를 추가합니다.

  컨테이너와 모든 내용물의 크기를 찾기 위해 [`getsizeof()`](#sys.getsizeof "sys.getsizeof")를 재귀적으로 사용하는 예는 [recursive sizeof recipe](https://code.activestate.com/recipes/577504-compute-memory-footprint-of-an-object-and-its-cont/)를 참조하십시오.

**sys.getswitchinterval()**
  인터프리터의 “스레드 스위치 간격”을 초 단위로 반환합니다; [`setswitchinterval()`](#sys.setswitchinterval "sys.setswitchinterval")을 참조하십시오.

  버전 3.2에 추가.

**sys._getframe([*depth*])**
  호출 스택에서 프레임 객체를 반환합니다. 선택적 정수 *depth*가 제공되면, 스택 맨 위에서 지정한 수 만큼 아래에 있는 호출의 프레임 객체를 반환합니다. 호출 스택보다 깊으면, [`ValueError`](../builtins/exceptions.md#ValueError "ValueError")가 발생합니다. *depth*의 기본값은 0이며, 호출 스택의 맨 위에 있는 프레임을 반환합니다.

  인자 `frame`으로 [감사 이벤트](#auditing) `sys._getframe`을 발생시킵니다.

  이 함수는 내부와 특수 목적으로만 사용해야 합니다. 모든 파이썬 구현에 존재한다고 보장되는 것은 아닙니다.

**sys._getframemodulename([*depth*])**
  호출 스택에서 모듈의 이름을 반환합니다. 선택적 정수 *depth*가 제공되면, 스택 맨 위에서 지정한 수 만큼 아래에 있는 호출의 모듈을 반환합니다. 호출 스택보다 깊거나, 모듈을 식별할 수 없으면, `None`이 반환됩니다. *depth*의 기본값은 0이며, 호출 스택의 맨 위에 있는 모듈을 반환합니다.

  인자 `depth`로 [감사 이벤트](#auditing) `sys._getframemodulename`을 발생시킵니다.

  이 함수는 내부와 특수 목적으로만 사용해야 합니다. 모든 파이썬 구현에 존재한다고 보장되는 것은 아닙니다.

  버전 3.12에 추가.

**sys.getobjects(*limit*[, *type*])**
  이 함수는 CPython이 특수한 구성 옵션 [`--with-trace-refs`](../using/configure.md#cmdoption-with-trace-refs)를 사용하여 빌드된 경우에만 존재합니다. 가비지 수거 문제를 디버깅하기 위한 용도로만 만들어졌습니다.

  동적으로 할당된 파이썬 객체를 최대 *limit* 개까지 담은 리스트를 반환합니다. *type*이 주어지면, 정확히 그 형인 객체만 포함합니다 (서브 형은 포함하지 않습니다).

  리스트에 있는 객체는 사용하기에 안전하지 않습니다. 구체적으로, 결과에는 객체 할당자 상태를 공유하는 모든 인터프리터(즉, [`PyInterpreterConfig.use_main_obmalloc`](https://docs.python.org/3.15/c-api/subinterpreters.html#c.PyInterpreterConfig.use_main_obmalloc "PyInterpreterConfig.use_main_obmalloc")을 1로 설정하거나 [`Py_NewInterpreter()`](https://docs.python.org/3.15/c-api/subinterpreters.html#c.Py_NewInterpreter "Py_NewInterpreter")를 사용하여 만든 인터프리터와 [메인 인터프리터](https://docs.python.org/3.15/c-api/subinterpreters.html#sub-interpreter-support))의 객체가 포함됩니다. 서로 다른 인터프리터의 객체를 섞으면 충돌이나 다른 예기치 않은 동작이 발생할 수 있습니다.

  이 함수는 특수 목적으로만 사용해야 합니다. 모든 파이썬 구현에 존재한다고 보장되는 것은 아닙니다.

  버전 3.14에서 변경: 결과에 다른 인터프리터의 객체가 포함될 수 있습니다.

**sys.getprofile()**
  [`setprofile()`](#sys.setprofile "sys.setprofile")에 의해 설정된 프로파일러 함수를 얻습니다.

**sys.gettrace()**
  [`settrace()`](#sys.settrace "sys.settrace")에 의해 설정된 추적 함수를 얻습니다.

  [`gettrace()`](#sys.gettrace "sys.gettrace") 함수는 디버거, 프로파일러, 커버리지 도구 등을 구현하기 위한 것입니다. 그 동작은 언어 정의의 일부라기보다는 구현 플랫폼의 일부이기 때문에, 모든 파이썬 구현에서 사용 가능한 것은 아닙니다.

**sys.getwindowsversion()**
  현재 실행 중인 윈도우 버전을 설명하는 네임드 튜플을 반환합니다. 명명된 요소는 *major*, *minor*, *build*, *platform*, *service_pack*, *service_pack_minor*, *service_pack_major*, *suite_mask*, *product_type* 및 *platform_version*입니다. *service_pack*은 문자열을 포함하고 *platform_version*은 3-튜플이며 다른 모든 값은 정수입니다. 구성 요소는 이름으로도 액세스할 수 있어서, `sys.getwindowsversion()[0]` 은 `sys.getwindowsversion().major`와 동등합니다. 이전 버전과의 호환성을 위해, 처음 5개 요소 만 인덱싱을 통해 꺼낼 수 있습니다.

  *platform*은 `2` (VER_PLATFORM_WIN32_NT) 입니다.

  *product_type*은 다음 값 중 하나일 수 있습니다:

  | 상수 | 의미 |
  | --- | --- |
  | `1` (VER_NT_WORKSTATION) | 시스템은 워크 스테이션입니다. |
  | `2` (VER_NT_DOMAIN_CONTROLLER) | 시스템은 도메인 컨트롤러입니다. |
  | `3` (VER_NT_SERVER) | 시스템은 서버이지만, 도메인 컨트롤러는 아닙니다. |

  이 함수는 Win32 `GetVersionEx()` 함수를 감쌉니다; 이러한 필드에 대한 자세한 내용은 `OSVERSIONINFOEX()` 에 대한 마이크로소프트 설명서를 참조하십시오.

  *platform_version*은 프로세스에 대해 에뮬레이션 되는 버전이 아니라, 주 버전, 부 버전 및 현재 운영 체제의 빌드 번호를 반환합니다. 기능 감지가 아닌 로깅에 사용하기 위한 것입니다.

  참고

  *platform_version*은 kernel32.dll에서 버전을 파생하며, 이는 OS 버전과 다른 버전일 수 있습니다. 정확한 OS 버전을 얻으려면 [`platform`](platform.md#module-platform "platform: Retrieves as much platform identifying data as possible.") 모듈을 사용하세요.

  [가용성](intro.md#availability): Windows.

  버전 3.2에서 변경: 네임드 튜플로 변경되어 *service_pack_minor*, *service_pack_major*, *suite_mask* 및 *product_type*이 추가되었습니다.

  버전 3.6에서 변경: *platform_version*을 추가했습니다

**sys.get_asyncgen_hooks()**
  `(firstiter, finalizer)` 형식의 [`namedtuple`](collections.md#collections.namedtuple "collections.namedtuple")과 유사한 *asyncgen_hooks* 객체를 반환합니다. 여기서 *firstiter*와 *finalizer*는 `None`이나 [비동기 제너레이터 이터레이터](../glossary.md#term-asynchronous-generator-iterator)를 인자로 취하는 함수로 기대되며, 이벤트 루프에 의해 비동기 제너레이터의 파이널리제이션을 스케줄 하는 데 사용됩니다.

  버전 3.6에 추가: 자세한 내용은 [**PEP 525**](https://peps.python.org/pep-0525/)를 참조하십시오.

  참고

  이 함수는 잠정적(provisional)으로 추가되었습니다 (자세한 내용은 [**PEP 411**](https://peps.python.org/pep-0411/)을 참조하십시오).

**sys.get_coroutine_origin_tracking_depth()**
  [`set_coroutine_origin_tracking_depth()`](#sys.set_coroutine_origin_tracking_depth "sys.set_coroutine_origin_tracking_depth")로 설정된 현재 코루틴 원점 추적 깊이를 가져옵니다.

  버전 3.7에 추가.

  참고

  이 함수는 잠정적(provisional)으로 추가되었습니다 (자세한 내용은 [**PEP 411**](https://peps.python.org/pep-0411/)을 참조하십시오). 디버깅 목적으로만 사용하십시오.

**sys.hash_info**
  숫자 해시 구현의 매개 변수를 제공하는 [네임드 튜플](../glossary.md#term-named-tuple). 숫자 형의 해싱에 대한 자세한 내용은 [숫자 형의 해싱](../builtins/stdtypes.md#numeric-hash)을 참조하십시오.

  **hash_info.width**
    해시값에 사용되는 비트 폭

  **hash_info.modulus**
    수치 해시 체계에 사용되는 소수 모듈러스 P

  **hash_info.inf**
    양의 무한대에 대해 반환된 해시값

  **hash_info.nan**
    (이 어트리뷰트는 더는 사용되지 않습니다)

  **hash_info.imag**
    복소수의 허수부에 사용되는 승수(multiplier)

  **hash_info.algorithm**
    str, bytes 및 memoryview의 해싱 알고리즘 이름

  **hash_info.hash_bits**
    해시 알고리즘의 내부 출력 크기

  **hash_info.seed_bits**
    해시 알고리즘의 시드 키 크기

  **hash_info.cutoff**
    `[1, cutoff)` 범위의 작은 문자열 DJBX33A 최적화에 대한 컷오프.

  버전 3.2에 추가.

  버전 3.4에서 변경: *algorithm*, *hash_bits*, *seed_bits* 및 *cutoff*가 추가되었습니다.

**sys.hexversion**
  단일 정수로 인코딩된 버전 번호. 이것은 비 프로덕션 릴리스에 대한 적절한 지원을 포함하여, 버전마다 증가함이 보장됩니다. 예를 들어, 파이썬 인터프리터가 버전 1.5.2 이상인지 검사하려면, 다음을 사용하십시오:

  ```python
  if sys.hexversion >= 0x010502F0:
      # 고급 기능을 사용합니다
      ...
  else:
      # 대안 구현을 사용하거나 사용자에게 경고합니다
      ...
  ```

  내장 [`hex()`](../builtins/functions.md#hex "hex") 함수에 전달한 결과로 볼 때만 실제로 의미가 있기 때문에 이것을 `hexversion`이라고 합니다. [네임드 튜플](../glossary.md#term-named-tuple) [`sys.version_info`](#sys.version_info "sys.version_info")는 같은 정보의 더 인간 친화적인 인코딩으로 사용될 수 있습니다.

  `hexversion`에 대한 자세한 내용은 [API와 ABI 버전 붙이기](https://docs.python.org/3.15/c-api/apiabiversion.html#apiabiversion) 에서 찾을 수 있습니다.

**sys.implementation**
  현재 실행 중인 파이썬 인터프리터의 구현에 대한 정보가 포함된 객체. 모든 파이썬 구현에서 다음과 같은 어트리뷰트가 있어야 합니다.

  *name*은 구현 식별자입니다, 예를 들어 `'cpython'`. 실제 문자열은 파이썬 구현에 의해 정의되지만, 소문자임이 보장됩니다.

  *version*은 [`sys.version_info`](#sys.version_info "sys.version_info")와 같은 형식의 네임드 튜플입니다. 파이썬 *구현*의 버전을 나타냅니다. 이것은 현재 실행 중인 인터프리터가 준수하는, `sys.version_info`가 나타내는, 특정 버전의 파이썬 *언어*와는 다른 의미입니다. 예를 들어, PyPy 1.8의 경우 `sys.implementation.version`은 `sys.version_info(1, 8, 0, 'final', 0)`일 수 있지만, `sys.version_info`는 `sys.version_info(2, 7, 2, 'final', 0)`입니다. CPython의 경우 참조 구현이기 때문에 같은 값입니다.

  *hexversion*은 [`sys.hexversion`](#sys.hexversion "sys.hexversion")과 같은 16진수 형식의 구현 버전입니다.

  *cache_tag*는 임포트 절차에서 캐시 된 모듈의 파일명에 사용되는 태그입니다. 관습상, `'cpython-33'`과 같이 구현 이름과 버전을 합성한 것입니다. 그러나, 파이썬 구현은 적절하다면 다른 값을 사용할 수 있습니다. `cache_tag`가 `None`으로 설정되면, 모듈 캐싱을 사용하지 않아야 함을 나타냅니다.

  *supports_isolated_interpreters*는 불리언 값으로, 이 구현이 여러 개의 격리된 인터프리터를 지원하는지를 나타냅니다. 대부분의 플랫폼에서 CPython의 경우 `True`입니다. 이를 지원하는 플랫폼은 저수준 `_interpreters` 모듈을 구현합니다.

  더 보기

  [**PEP 684**](https://peps.python.org/pep-0684/), [**PEP 734**](https://peps.python.org/pep-0734/) 및 [`concurrent.interpreters`](concurrent.interpreters.md#module-concurrent.interpreters "concurrent.interpreters: Multiple interpreters in the same process").

  [`sys.implementation`](#sys.implementation "sys.implementation")은 파이썬 구현에 고유한 추가 어트리뷰트를 포함할 수 있습니다. 이러한 비표준 어트리뷰트는 밑줄로 시작해야 하며, 여기에서는 설명하지 않습니다. 내용과 관계없이, `sys.implementation`은 인터프리터 실행 중이나 구현 버전 간에 변경되지 않습니다. (그러나, 파이썬 언어 버전 간에는 변경될 수 있습니다.) 자세한 정보는 [**PEP 421**](https://peps.python.org/pep-0421/)을 참조하십시오.

  버전 3.3에 추가.

  버전 3.14에서 변경: `supports_isolated_interpreters` 필드가 추가되었습니다.

  참고

  새로운 필수 어트리뷰트를 추가하려면 일반 PEP 프로세스를 거쳐야 합니다. 자세한 정보는 [**PEP 421**](https://peps.python.org/pep-0421/)을 참조하십시오.

**sys.int_info**
  파이썬의 정수 내부 표현에 대한 정보를 담고 있는 [네임드 튜플](../glossary.md#term-named-tuple). 어트리뷰트는 읽기 전용입니다.

  **int_info.bits_per_digit**
    각 자릿수에 담긴 비트 수. 파이썬 정수는 내부적으로 기수(base) `2**int_info.bits_per_digit`로 저장됩니다.

  **int_info.sizeof_digit**
    자릿수를 나타내는 데 사용되는 C형의 바이트 단위 크기.

  **int_info.default_max_str_digits**
    달리 명시적으로 구성하지 않았을 때 [`sys.get_int_max_str_digits()`](#sys.get_int_max_str_digits "sys.get_int_max_str_digits")의 기본값.

  **int_info.str_digits_check_threshold**
    [`sys.set_int_max_str_digits()`](#sys.set_int_max_str_digits "sys.set_int_max_str_digits"), [`PYTHONINTMAXSTRDIGITS`](../using/cmdline.md#envvar-PYTHONINTMAXSTRDIGITS) 또는 [`-X int_max_str_digits`](../using/cmdline.md#cmdoption-X)의 0이 아닌 최솟값.

  버전 3.1에 추가.

  버전 3.11에서 변경: [`default_max_str_digits`](#sys.int_info.default_max_str_digits "sys.int_info.default_max_str_digits")와 [`str_digits_check_threshold`](#sys.int_info.str_digits_check_threshold "sys.int_info.str_digits_check_threshold")가 추가되었습니다.

**sys.__interactivehook__**
  이 어트리뷰트가 존재하면, [대화형 모드](../tutorial/interpreter.md#tut-interactive)로 인터프리터가 시작될 때 해당 값이 (인자 없이) 자동으로 호출됩니다. 이것은 [`PYTHONSTARTUP`](../using/cmdline.md#envvar-PYTHONSTARTUP) 파일을 읽은 후에 수행되므로, 그곳에서 이 훅을 설정할 수 있습니다. [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 모듈은 [이것을 설정합니다](site.md#rlcompleter-config).

  시작 시 훅이 호출될 때 훅 객체를 인자로 [감사 이벤트](#auditing) `cpython.run_interactivehook`을 발생시킵니다.

  버전 3.4에 추가.

**sys.intern(*string*)**
  “인턴 된(interned)” 문자열 테이블에 *string*을 넣고, *string* 자신이거나 사본인 인턴 된 문자열을 반환합니다. 문자열을 인턴 하는 것은 딕셔너리 조회에서 약간의 성능 개선을 얻는 데 유용합니다 – 딕셔너리의 키가 인턴 되고. 조회 키가 인턴 되면, (해싱 후의) 키 비교는 문자열 비교 대신 포인터 비교를 수행 할 수 있습니다. 일반적으로, 파이썬 프로그램에서 사용되는 이름은 자동으로 인턴 되며, 모듈, 클래스 또는 인스턴스 어트리뷰트를 담는 데 사용되는 딕셔너리는 인턴 된 키를 갖습니다.

  인턴 된 문자열은 [불멸](../glossary.md#term-immortal)이 아닙니다; 이점을 얻으려면 [`intern()`](#sys.intern "sys.intern")의 반환 값에 대한 참조를 유지해야 합니다.

**sys._is_gil_enabled()**
  [GIL](../glossary.md#term-GIL)이 활성화되어 있으면 [`True`](../builtins/constants.md#True "True")를 반환하고, 비활성화되어 있으면 [`False`](../builtins/constants.md#False "False")를 반환합니다.

  버전 3.13에 추가.

  모든 파이썬 구현에 존재한다고 보장되는 것은 아닙니다.

**sys.is_finalizing()**
  메인 파이썬 인터프리터가 [종료](../glossary.md#term-interpreter-shutdown) 중이면 [`True`](../builtins/constants.md#True "True")를 반환합니다. 그렇지 않으면 [`False`](../builtins/constants.md#False "False")를 반환합니다.

  [`PythonFinalizationError`](../builtins/exceptions.md#PythonFinalizationError "PythonFinalizationError") 예외도 참조하세요.

  버전 3.5에 추가.

**sys._jit**
  JIT(just-in-time) 컴파일을 관찰하기 위한 유틸리티.

  JIT 컴파일은 CPython의 *실험적인 구현 세부 사항*입니다. 모든 파이썬 구현, 버전 또는 빌드 구성에 `sys._jit`가 존재하거나 같은 방식으로 동작한다고 보장되지 않습니다.

  버전 3.14에 추가.

  **_jit.is_available()**
    현재 파이썬 실행 파일이 JIT 컴파일을 지원하면 `True`를, 그렇지 않으면 `False`를 반환합니다. 윈도우에서는 `--experimental-jit` 옵션으로, 다른 모든 플랫폼에서는 [`--enable-experimental-jit`](../using/configure.md#cmdoption-enable-experimental-jit) 옵션으로 CPython을 빌드하여 제어할 수 있습니다.

  **_jit.is_enabled()**
    현재 파이썬 프로세스에서 JIT 컴파일이 활성화되어 있으면 ([`sys._jit.is_available()`](#sys._jit.is_available "sys._jit.is_available")을 함축합니다) `True`를, 그렇지 않으면 `False`를 반환합니다. JIT 컴파일을 사용할 수 있으면, 인터프리터 시작 시 [`PYTHON_JIT`](../using/cmdline.md#envvar-PYTHON_JIT) 환경 변수를 `0`(비활성화)이나 `1`(활성화)로 설정하여 제어할 수 있습니다.

  **_jit.is_active()**
    최상단 파이썬 프레임이 현재 JIT 코드를 실행 중이면 ([`sys._jit.is_enabled()`](#sys._jit.is_enabled "sys._jit.is_enabled")를 함축합니다) `True`를, 그렇지 않으면 `False`를 반환합니다.

    참고

    이 함수는 JIT 자체를 테스트하고 디버깅하기 위한 것입니다. 다른 목적으로는 사용하지 않아야 합니다.

    참고

    추적(tracing) JIT 컴파일러의 특성상, 이 함수를 반복해서 호출하면 놀라운 결과가 나올 수 있습니다. 예를 들어, 반환 값에 따라 분기하면 예기치 않은 동작이 발생할 가능성이 큽니다 (그렇게 함으로써 JIT 코드에 진입하거나 JIT 코드를 빠져나가게 되는 경우):

    ```pycon
    >>> for warmup in range(BIG_NUMBER):
    ...     # This line is "hot", and is eventually JIT-compiled:
    ...     if sys._jit.is_active():
    ...         # This line is "cold", and is run in the interpreter:
    ...         assert sys._jit.is_active()
    ...
    Traceback (most recent call last):
      File "<stdin>", line 5, in <module>
        assert sys._jit.is_active()
               ~~~~~~~~~~~~~~~~~~^^
    AssertionError
    ```

**sys.last_exc**
  이 변수가 항상 정의되는 것은 아닙니다; 예외가 처리되지 않고 인터프리터가 에러 메시지와 스택 트레이스백을 인쇄할 때 예외 인스턴스로 설정됩니다. 의도된 용도는 대화형 사용자가 디버거 모듈을 임포트하고 에러를 일으킨 명령을 다시 실행하지 않고도 사후 디버깅에 참여할 수 있도록 하는 것입니다. (사후 디버거에 들어가기 위해 일반적으로 `import pdb; pdb.pm()`을 사용합니다; 자세한 내용은 [`pdb`](pdb.md#module-pdb "pdb: The Python debugger for interactive interpreters.") 모듈을 참조하십시오.)

  버전 3.12에 추가.

**sys._is_immortal(*op*)**
  주어진 객체가 [불멸](../glossary.md#term-immortal)이면 [`True`](../builtins/constants.md#True "True")를, 그렇지 않으면 [`False`](../builtins/constants.md#False "False")를 반환합니다.

  참고

  불멸인 (따라서 이 함수에 전달하면 `True`를 반환하는) 객체가 향후 버전에서도 불멸이라고 보장되지 않으며, 필멸 객체의 경우에도 마찬가지입니다.

  버전 3.14에 추가.

  이 함수는 특수 목적으로만 사용해야 합니다. 모든 파이썬 구현에 존재한다고 보장되는 것은 아닙니다.

**sys._is_interned(*string*)**
  주어진 문자열이 “인턴” 되었으면 [`True`](../builtins/constants.md#True "True")를, 그렇지 않으면 [`False`](../builtins/constants.md#False "False")를 반환합니다.

  버전 3.13에 추가.

  모든 파이썬 구현에 존재한다고 보장되는 것은 아닙니다.

**sys.last_type**

**sys.last_value**

**sys.last_traceback**
  이 세 변수는 폐지되었습니다. 대신 [`sys.last_exc`](#sys.last_exc "sys.last_exc")를 사용하세요. 이들은 위의 [`exc_info()`](#sys.exc_info "sys.exc_info")가 반환하는 것과 같은 `sys.last_exc`의 레거시 표현을 담고 있습니다.

**sys.lazy_modules**
  현재 인터프리터에서 지연 임포트 되었지만 아직 로드되지 않은 완전히 정규화된 모듈 이름 문자열의 [`set`](../builtins/stdtypes.md#set "set"). 지연 임포트 된 모듈에 처음 액세스하면, 일반적으로 그 이름이 이 집합에서 제거됩니다.

  이 집합에는 몇 가지 추가 문자열이 포함될 수 있습니다. 디버깅과 내부 검사를 위한 것이며, 사용하는 측에서 각 항목의 상태를 확인할 것으로 기대합니다.

  현재, `lazy_modules`에는 다음도 포함될 수 있습니다:

  - (모듈이 아닌) *어트리뷰트*의 이름, 가령 `lazy from pathlib import Path`를 실행한 후의 `"pathlib.Path"`, 그리고
  - 이미 액세스한 항목의 이름.

  향후 파이썬 버전에서는 이것들이 제거되거나 다른 추가 항목이 더해질 수 있습니다.

  [`set_lazy_imports()`](#sys.set_lazy_imports "sys.set_lazy_imports")와 [지연 임포트](../reference/simple_stmts.md#lazy-imports)도 참조하세요.

  버전 3.15에 추가.

**sys.maxsize**
  [`Py_ssize_t`](https://docs.python.org/3.15/c-api/intro.html#c.Py_ssize_t "Py_ssize_t") 형의 변수가 취할 수 있는 최댓값을 제공하는 정수. 일반적으로 32비트 플랫폼에서는 `2**31 - 1`이고 64비트 플랫폼에서는 `2**63 - 1`입니다.

**sys.maxunicode**
  가장 큰 유니코드 코드 포인트의 값을 제공하는 정수, 즉 `1114111` (16진수로 `0x10FFFF`).

  버전 3.3에서 변경: [**PEP 393**](https://peps.python.org/pep-0393/) 이전에는, 유니코드 문자가 UCS-2와 UCS-4 중 어는 것으로 저장되었는지를 지정하는 구성 옵션에 따라, `sys.maxunicode`는 `0xFFFF`나 `0x10FFFF`이었습니다.

**sys.meta_path**
  [메타 경로 파인더](../glossary.md#term-meta-path-finder) 객체의 리스트. 이 객체의 [`find_spec()`](importlib.md#importlib.abc.MetaPathFinder.find_spec "importlib.abc.MetaPathFinder.find_spec") 메서드를 호출해서 임포트 할 모듈을 찾을 수 있는지 확인할 수 있습니다. 기본적으로, 파이썬의 기본 임포트 의미 체계를 구현하는 항목들을 포함합니다. 최소한 임포트 할 모듈의 절대 이름으로 `find_spec()` 메서드가 호출됩니다. 임포트 할 모듈이 패키지에 포함되어 있으면, 부모 패키지의 [`__path__`](../reference/datamodel.md#module.__path__ "module.__path__") 어트리뷰트가 두 번째 인자로 전달됩니다. 이 메서드는 [모듈 스펙](../glossary.md#term-module-spec)이나 모듈을 찾을 수 없으면 `None`을 반환합니다.

  더 보기

  **[`importlib.abc.MetaPathFinder`](importlib.md#importlib.abc.MetaPathFinder "importlib.abc.MetaPathFinder")**
    [`meta_path`](#sys.meta_path "sys.meta_path")에 있는 파인더 객체의 인터페이스를 정의하는 추상 베이스 클래스.

  **[`importlib.machinery.ModuleSpec`](importlib.md#importlib.machinery.ModuleSpec "importlib.machinery.ModuleSpec")**
    [`find_spec()`](importlib.md#importlib.abc.MetaPathFinder.find_spec "importlib.abc.MetaPathFinder.find_spec")이 이 구상 클래스의 인스턴스를 반환해야 합니다.

  버전 3.4에서 변경: [모듈 스펙](../glossary.md#term-module-spec)은 파이썬 3.4에서 [**PEP 451**](https://peps.python.org/pep-0451/)에 의해 도입되었습니다.

  버전 3.12에서 변경: [`meta_path`](#sys.meta_path "sys.meta_path") 항목에 [`find_spec()`](importlib.md#importlib.abc.MetaPathFinder.find_spec "importlib.abc.MetaPathFinder.find_spec") 메서드가 없으면 `find_module()` 메서드를 찾는 폴백을 제거했습니다.

**sys.modules**
  이것은 모듈 이름을 이미 로드된 모듈로 매핑하는 딕셔너리입니다. 모듈의 재로딩과 기타 트릭을 강제하기 위해 조작할 수 있습니다. 그러나 딕셔너리를 교체하는 것은 예상대로 작동하지는 않으며 딕셔너리에서 필수 항목을 삭제하면 파이썬이 실패할 수 있습니다. 이 전역 딕셔너리를 이터레이트 하려면 항상 `sys.modules.copy()` 또는 `tuple(sys.modules)` 를 사용하여, 다른 스레드의 코드나 활동의 부작용으로 인해 이터레이션 중 딕셔너리 크기가 변경되어 발생하는 예외를 피하십시오.

**sys.orig_argv**
  파이썬 실행 파일에 전달된 원래 명령 줄 인자의 리스트.

  [`sys.orig_argv`](#sys.orig_argv "sys.orig_argv")의 요소는 파이썬 인터프리터에 대한 인자이고, [`sys.argv`](#sys.argv "sys.argv")의 요소는 사용자 프로그램에 대한 인자입니다. 인터프리터 자체가 소비하는 인자는 `sys.orig_argv`에는 있고 `sys.argv`에는 없습니다.

  버전 3.10에 추가.

**sys.path**
  모듈의 검색 경로를 지정하는 문자열 리스트. 환경 변수 [`PYTHONPATH`](../using/cmdline.md#envvar-PYTHONPATH)와 설치 종속 기본값으로 초기화되었습니다.

  기본적으로, 프로그램을 시작할 때 초기화되면서 잠재적으로 안전하지 않은 경로가 [`sys.path`](#sys.path "sys.path")의 앞에 추가됩니다 ([`PYTHONPATH`](../using/cmdline.md#envvar-PYTHONPATH)의 결과로 삽입된 항목 *앞*에):

  - `python -m module` 명령 줄: 현재 작업 디렉터리를 앞에 붙입니다.
  - `python script.py` 명령 줄: 스크립트의 디렉터리를 앞에 추가합니다. 심볼릭 링크이면, 심볼릭 링크를 해석합니다.
  - `python -c code`와 `python` (REPL) 명령 줄: 현재 작업 디렉터리를 의미하는 빈 문자열을 앞에 추가합니다.

  잠재적으로 안전하지 않은 이 경로를 앞에 추가하지 않으려면, [`-P`](../using/cmdline.md#cmdoption-P) 명령 줄 옵션이나 [`PYTHONSAFEPATH`](../using/cmdline.md#envvar-PYTHONSAFEPATH) 환경 변수를 사용하세요.

  프로그램은 자체 목적으로 이 리스트를 자유롭게 수정할 수 있습니다. 문자열만 [`sys.path`](#sys.path "sys.path")에 추가해야 합니다; 임포트 하는 동안 다른 모든 데이터형은 무시됩니다.

  더 보기

  - 모듈 [`site`](site.md#module-site "site: Module responsible for site-specific configuration."). 이것은 .pth 파일을 사용하여 [`sys.path`](#sys.path "sys.path")를 확장하는 방법에 관해 설명합니다.

**sys._path0**
  파이썬 시작 시 [`sys.path`](#sys.path "sys.path")의 앞에 추가되는 경로:

  - `python -m module` 명령 줄로 모듈을 실행하면 현재 디렉터리.
  - `python script.py`로 스크립트를 실행하면 스크립트의 디렉터리.
  - 그렇지 않고 `python -c code`나 `python` (REPL) 명령 줄이면 현재 작업 디렉터리를 의미하는 빈 문자열.

  [`-P`](../using/cmdline.md#cmdoption-P)나 [`-I`](../using/cmdline.md#cmdoption-I) 명령 줄 옵션을 사용하거나 [`PYTHONSAFEPATH`](../using/cmdline.md#envvar-PYTHONSAFEPATH) 환경 변수를 사용하면, [`sys._path0`](#sys._path0 "sys._path0")은 `None`이고 [`sys.path`](#sys.path "sys.path")는 변경되지 않은 채로 유지됩니다.

  버전 3.15.3에 추가.

**sys.path_hooks**
  경로 인자를 취해서 경로를 위한 [파인더](../glossary.md#term-finder)를 만들려고 시도하는 콜러블의 리스트. 파인더를 만들 수 있으면, 콜러블이 반환하고, 그렇지 않으면 [`ImportError`](../builtins/exceptions.md#ImportError "ImportError")를 발생시킵니다.

  원래 [**PEP 302**](https://peps.python.org/pep-0302/)에서 지정되었습니다.

**sys.path_importer_cache**
  [파인더](../glossary.md#term-finder) 객체의 캐시 역할을 하는 딕셔너리. 키는 [`sys.path_hooks`](#sys.path_hooks "sys.path_hooks")에 전달된 경로이며 값은 찾은 파인더입니다. 경로가 유효한 파일 시스템 경로이지만 `sys.path_hooks`에 파인더가 없으면 `None`이 저장됩니다.

  원래 [**PEP 302**](https://peps.python.org/pep-0302/)에서 지정되었습니다.

**sys.platform**
  플랫폼 식별자를 담은 문자열. 알려진 값은 다음과 같습니다:

  | 시스템 | `platform` 값 |
  | --- | --- |
  | AIX | `'aix'` |
  | 안드로이드 | `'android'` |
  | Emscripten | `'emscripten'` |
  | FreeBSD | `'freebsd'` |
  | iOS | `'ios'` |
  | 리눅스 | `'linux'` |
  | 맥 OS | `'darwin'` |
  | 윈도우 | `'win32'` |
  | 윈도우/Cygwin | `'cygwin'` |
  | WASI | `'wasi'` |

  표에 나열되지 않은 유닉스 시스템에서, 이 값은 `uname -s`가 반환하는 OS 이름을 소문자로 바꾸고 `uname -r`이 반환하는 버전의 첫 부분을 덧붙인 것으로 (예를 들어 `'sunos5'`), *파이썬이 빌드된 시점*을 기준으로 합니다. 따라서 특정 시스템 버전을 검사하려는 것이 아니라면, 다음 관용구를 사용하는 것이 좋습니다:

  ```python
  if sys.platform.startswith('sunos'):
      # SunOS-specific code here...
  ```

  버전 3.3에서 변경: 리눅스에서, [`sys.platform`](#sys.platform "sys.platform")은 더는 주 버전을 포함하지 않습니다. `'linux2'`나 `'linux3'` 대신, 항상 `'linux'`입니다.

  버전 3.8에서 변경: AIX에서, [`sys.platform`](#sys.platform "sys.platform")은 더는 주 버전을 포함하지 않습니다. `'aix5'`나 `'aix7'` 대신, 항상 `'aix'`입니다.

  버전 3.13에서 변경: 안드로이드에서, 이제 [`sys.platform`](#sys.platform "sys.platform")은 `'linux'` 대신 `'android'`를 반환합니다.

  버전 3.14에서 변경: FreeBSD에서, [`sys.platform`](#sys.platform "sys.platform")은 더는 주 버전을 포함하지 않습니다. `'freebsd13'`이나 `'freebsd14'` 대신 항상 `'freebsd'`입니다.

  더 보기

  [`os.name`](os.md#os.name "os.name")은 덜 세분되어 있습니다. [`os.uname()`](os.md#os.uname "os.uname")은 시스템 종속 버전 정보를 제공합니다.

  [`platform`](platform.md#module-platform "platform: Retrieves as much platform identifying data as possible.") 모듈은 시스템 식별자에 대한 상세한 검사를 제공합니다.

**sys.platlibdir**
  플랫폼별 라이브러리 디렉터리의 이름. 표준 라이브러리의 경로와 설치된 확장 모듈들의 경로를 빌드하는 데 사용됩니다.

  대부분의 플랫폼에서 `"lib"`와 같습니다. Fedora와 SuSE에서는, 64비트 플랫폼에서 `"lib64"`와 같으며 다음과 같은 `sys.path` 경로를 제공합니다 (`X.Y`는 파이썬 `major.minor` 버전):

  - `/usr/lib64/pythonX.Y/`: 표준 라이브러리 ([`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈의 `os.py`와 같은)
  - `/usr/lib64/pythonX.Y/lib-dynload/`: 표준 라이브러리의 C 확장 모듈 ([`errno`](errno.md#module-errno "errno: Standard errno system symbols.") 모듈과 같은, 정확한 파일 이름은 플랫폼에 따라 다릅니다)
  - `/usr/lib/pythonX.Y/site-packages/` (항상 `lib`를 사용합니다, [`sys.platlibdir`](#sys.platlibdir "sys.platlibdir")이 아닙니다): 제삼자 모듈
  - `/usr/lib64/pythonX.Y/site-packages/`: 제삼자 패키지의 C 확장 모듈

  버전 3.9에 추가.

**sys.prefix**
  플랫폼 독립적인 파이썬 파일이 설치되는 사이트별 디렉터리 접두사를 제공하는 문자열; 유닉스에서, 기본 값은 `/usr/local`입니다. **configure** 스크립트에 대한 [`--prefix`](../using/configure.md#cmdoption-prefix) 인자를 사용하여 빌드 시 설정할 수 있습니다. 파생 경로는 [설치 경로](sysconfig.md#installation-paths)를 참조하십시오.

  참고

  [가상 환경](venv.md#venv-def)이 적용 중이면, 이 [`prefix`](#sys.prefix "sys.prefix")는 가상 환경을 가리킵니다. 파이썬 설치에 대한 값은 여전히 [`base_prefix`](#sys.base_prefix "sys.base_prefix")를 통해 사용할 수 있습니다. 자세한 정보는 [가상 환경](sys_path_init.md#sys-path-init-virtual-environments)를 참조하세요.

  버전 3.14에서 변경: [가상 환경](venv.md#venv-def)에서 실행될 때, 이제 [`prefix`](#sys.prefix "sys.prefix")와 [`exec_prefix`](#sys.exec_prefix "sys.exec_prefix")는 [`site`](site.md#module-site "site: Module responsible for site-specific configuration.") 대신 [경로 초기화](sys_path_init.md#sys-path-init)에 의해 가상 환경 접두사로 설정됩니다. 이는 `site`가 비활성화된 경우([`-S`](../using/cmdline.md#cmdoption-S))에도 `prefix`와 `exec_prefix`가 항상 가상 환경을 가리킨다는 의미입니다.

**sys.ps1**

**sys.ps2**
  인터프리터의 기본과 보조 프롬프트를 지정하는 문자열. 인터프리터가 대화형 모드일 때만 정의됩니다. 이 경우 초깃값은 `'>>> '`과 `'... '`입니다. 문자열이 아닌 객체가 어느 변수에라도 지정되면, 인터프리터가 새 대화식 명령을 읽을 준비를 할 때마다 그 객체의 [`str()`](../builtins/stdtypes.md#str "str")이 재평가됩니다; 동적 프롬프트를 구현하는 데 사용할 수 있습니다.

**sys.setdlopenflags(*n*)**
  인터프리터가 확장 모듈을 로드할 때와 같이 `dlopen()` 호출에 인터프리터가 사용하는 플래그를 설정합니다. 무엇보다도, 이것은 `sys.setdlopenflags(0)`라고 호출하는 경우, 모듈을 임포트 할 때 심볼의 지연된 결정(lazy resolving)을 활성화합니다. 확장 모듈 간에 심볼을 공유하려면, `sys.setdlopenflags(os.RTLD_GLOBAL)`로 호출하십시오. 플래그 값의 기호 이름은 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.") 모듈에서 찾을 수 있습니다 (`RTLD_xxx` 상수, 예를 들어 [`os.RTLD_LAZY`](os.md#os.RTLD_LAZY "os.RTLD_LAZY")).

  [가용성](intro.md#availability): Unix.

**sys.set_int_max_str_digits(*maxdigits*)**
  이 인터프리터가 사용하는 [정수 문자열 변환 길이 제한](../builtins/stdtypes.md#int-max-str-digits)을 설정합니다. [`get_int_max_str_digits()`](#sys.get_int_max_str_digits "sys.get_int_max_str_digits")도 참조하세요.

  버전 3.11에 추가.

**sys.set_lazy_imports(*mode*)**
  현재 인터프리터의 지연 임포트 모드를 설정합니다. *mode* 매개변수는 다음 문자열 중 하나여야 합니다:

  - `"normal"`: [`lazy`](../reference/simple_stmts.md#lazy)와 [`module.__lazy_modules__`](../reference/datamodel.md#module.__lazy_modules__ "module.__lazy_modules__")를 존중합니다. 이것이 기본 모드입니다.
  - `"all"`: 대상이 될 수 있는 모든 모듈 스코프 임포트를 잠재적으로 지연시킵니다.

  [지연 임포트 제한 사항](../reference/simple_stmts.md#lazy-imports)은 `"all"` 모드에서도 적용됩니다. 모드 변경은 이후의 임포트 문에 적용됩니다. 이전 문에서 만들어진 지연 임포트 프락시를 해석하지는 않습니다.

  이 함수는 응용 프로그램 전체에 걸쳐 지연 임포트를 제어해야 하는 고급 사용자를 위한 것입니다. 이 함수는 응용 프로그램의 실행 시간 동작에 영향을 주므로, 라이브러리 개발자는 일반적으로 사용하지 않아야 합니다.

  모드 외에도, [`set_lazy_imports_filter()`](#sys.set_lazy_imports_filter "sys.set_lazy_imports_filter")가 제공하는 필터를 통해 지연 임포트를 제어할 수 있습니다.

  [`get_lazy_imports()`](#sys.get_lazy_imports "sys.get_lazy_imports")와 [지연 임포트](../reference/simple_stmts.md#lazy-imports)도 참조하세요.

  버전 3.15에 추가.

**sys.set_lazy_imports_filter(*filter*)**
  지연 임포트 필터 콜백을 설정합니다. *filter* 매개변수는 콜러블이거나, 필터를 지우려면 `None`이어야 합니다.

  필터 함수는 잠재적으로 지연될 수 있는 모든 임포트에 대해 호출되어, 실제로 지연되어야 하는지를 결정합니다. 다음 서명을 가져야 합니다:

  ```python
  def filter(importing_module: str | None, imported_module: str,
             fromlist: tuple[str, ...] | None) -> bool
  ```

  이 함수는 세 개의 위치 인자로 호출됩니다:

  - *importing_module*은 임포트를 실행하는 모듈의 이름이거나, 그 모듈의 전역에 `__name__`이 없으면 `None`입니다
  - *imported_module*은 임포트 되는 모듈의 해석된 이름입니다 (예를 들어, `lazy from .spam import eggs`는 `package.spam`을 전달합니다)
  - *fromlist*는 임포트 되는 이름의 튜플이거나 (`from ... import` 문의 경우), 일반 임포트의 경우 `None`입니다

  필터는 임포트가 지연되는 것을 허용하려면 `True`를, 즉시 임포트를 강제하려면 `False`를 반환해야 합니다.

  필터는 임포트 문이 실행될 때, 프락시가 만들어지기 전에 실행됩니다. 필터가 예외를 발생시키면, 예외는 그 문에서 전파됩니다. 필터는 달리 즉시 수행될 임포트를 지연시킬 수 없습니다.

  이것은 지연 임포트 동작에 대한 세밀한 제어가 필요한 전문 사용자를 위한 고급 기능입니다.

  [`get_lazy_imports_filter()`](#sys.get_lazy_imports_filter "sys.get_lazy_imports_filter")와 [지연 임포트](../reference/simple_stmts.md#lazy-imports)도 참조하세요.

  버전 3.15에 추가.

**sys.setprofile(*profilefunc*)**
  시스템의 프로파일 함수를 설정합니다. 파이썬에서 파이썬 소스 코드 프로파일러를 구현할 수 있도록 합니다. 파이썬 프로파일러에 대한 자세한 내용은 [profile — 순수 파이썬 프로파일러](profile.md#profile) 장을 참조하십시오. 시스템의 프로파일 함수는 시스템의 추적 함수([`settrace()`](#sys.settrace "sys.settrace")를 참조하십시오)와 유사하게 호출되지만, 다른 이벤트로 호출됩니다, 예를 들어 이 함수는 실행되는 줄마다 호출되지 않습니다 (오직 호출과 반환에서만 호출됩니다만, 예외가 설정되었을 때도 반환 이벤트가 보고됩니다). 이 함수는 스레드로 한정되지만, 프로파일러가 스레드 간의 컨텍스트 전환에 대해 알 방법이 없어서, 여러 스레드가 있을 때 이를 사용하는 것은 의미가 없습니다. 또한, 반환 값이 사용되지 않아서, 단순히 `None`을 반환할 수 있습니다. 프로파일 함수에서 에러가 발생하면 설정이 해제됩니다.

  참고

  `setprofile()`에는 [`settrace()`](#sys.settrace "sys.settrace")와 같은 추적 메커니즘이 사용됩니다. 추적 함수 내에서 (예를 들어 디버거 중단점에서) `setprofile()`로 호출을 추적하려면, [`call_tracing()`](#sys.call_tracing "sys.call_tracing")을 참조하세요.

  프로파일 함수에는 세 가지 인자가 있습니다: *frame*, *event* 및 *arg*. *frame*은 현재 스택 프레임입니다. *event*는 문자열입니다: `'call'`, `'return'`, `'c_call'`, `'c_return'` 또는 `'c_exception'`. *arg*는 이벤트 유형에 따라 다릅니다.

  이벤트의 의미는 다음과 같습니다:

  **`'call'`**
    함수가 호출되었습니다 (또는 다른 코드 블록에 진입했습니다). 프로파일 함수가 호출됩니다; *arg*는 `None`입니다.

  **`'return'`**
    함수(또는 다른 코드 블록)가 반환하려고 합니다. 프로파일 함수가 호출됩니다; *arg*는 반환될 값이거나, 예외가 발생하여 이벤트가 발생한 경우는 `None`입니다.

  **`'c_call'`**
    C 함수를 호출하려고 합니다. 확장 함수나 내장일 수 있습니다. *arg*는 C 함수 객체입니다.

  **`'c_return'`**
    C 함수가 반환했습니다. *arg*는 C 함수 객체입니다.

  **`'c_exception'`**
    C 함수에서 예외가 발생했습니다. *arg*는 C 함수 객체입니다.

  인자 없이 [감사 이벤트](#auditing) `sys.setprofile`을 발생시킵니다.

**sys.setrecursionlimit(*limit*)**
  파이썬 인터프리터 스택의 최대 깊이를 *limit*로 설정합니다. 이 제한은 무한 재귀로 인해 C 스택의 오버플로가 발생하고 파이썬이 충돌하는 것을 방지합니다.

  가능한 최대 제한은 플랫폼에 따라 다릅니다. 사용자는 깊은 재귀가 필요한 프로그램과 더 높은 제한을 지원하는 플랫폼이 있을 때 제한을 더 높게 설정해야 할 수 있습니다. 제한이 너무 높으면 충돌이 발생할 수 있기 때문에, 주의해서 사용해야 합니다.

  현재 재귀 깊이에서 새 제한이 너무 낮으면 [`RecursionError`](../builtins/exceptions.md#RecursionError "RecursionError") 예외가 발생합니다.

  버전 3.5.1에서 변경: 현재 재귀 깊이에서 새 한계가 너무 낮으면 이제 [`RecursionError`](../builtins/exceptions.md#RecursionError "RecursionError") 예외가 발생합니다.

**sys.setswitchinterval(*interval*)**
  인터프리터의 스레드 전환 간격을 (초 단위로) 설정합니다. 이 부동 소수점 값은 동시에 실행 중인 파이썬 스레드에 할당된 “시 분할(timeslices)”의 이상적인 지속 시간을 결정합니다. 특히 오래 실행되는 내부 함수나 메서드가 사용된다면, 실제 값은 더 클 수 있음에 유의하십시오. 또한, 간격이 끝날 때 어떤 스레드가 예약되는지는 운영 체제의 결정입니다. 인터프리터에는 자체 스케줄러가 없습니다.

  버전 3.2에 추가.

**sys.settrace(*tracefunc*)**
  시스템의 추적 함수를 설정합니다. 파이썬에서 파이썬 소스 코드 디버거를 구현할 수 있도록 합니다. 이 함수는 스레드로 한정됩니다; 디버거가 여러 스레드를 지원하려면, 디버깅 중인 각 스레드에 대해 [`settrace()`](#sys.settrace "sys.settrace")를 사용하여 추적 함수를 등록하거나, [`threading.settrace()`](threading.md#threading.settrace "threading.settrace")를 사용해야 합니다.

  추적 함수에는 세 개의 인자가 있어야 합니다: *frame*, *event* 및 *arg*. *frame*은 [현재 스택 프레임](../reference/datamodel.md#frame-objects)입니다. *event*는 문자열입니다: `'call'`, `'line'`, `'return'`, `'exception'` 또는 `'opcode'`. *arg*는 이벤트 유형에 따라 다릅니다.

  추적 함수는 새로운 로컬 스코프에 진입할 때마다 호출됩니다 (*event*가 `'call'`로 설정됩니다); 새 스코프에서 사용될 지역 추적 함수(local trace function)에 대한 참조를 반환하거나, 스코프를 추적하지 않아야 하면 `None`을 반환해야 합니다.

  지역 추적 함수는 자기 자신, 또는 해당 스코프의 지역 추적 합수로 사용될 다른 함수에 대한 참조를 반환해야 합니다.

  추적 함수에서 에러가 발생하면, `settrace(None)`이 호출되는 것처럼 설정이 해제됩니다.

  참고

  추적 함수(예를 들어 `settrace()`로 설정한 함수)를 호출하는 동안에는 추적이 비활성화됩니다. 재귀적인 추적에 대해서는 [`call_tracing()`](#sys.call_tracing "sys.call_tracing")을 참조하세요.

  이벤트의 의미는 다음과 같습니다:

  **`'call'`**
    함수가 호출되었습니다 (또는 다른 코드 블록에 진입했습니다). 전역 추적 함수가 호출됩니다; *arg*는 `None`입니다; 반환 값은 지역 추적 함수를 지정합니다.

  **`'line'`**
    인터프리터가 새로운 코드 줄을 실행하거나 루프의 조건을 다시 실행하려고 합니다. 지역 추적 함수가 호출됩니다. *arg*는 `None`입니다. 반환 값은 새로운 지역 추적 함수를 지정합니다. 이것이 어떻게 작동하는지에 대한 자세한 설명은 [InternalDocs/code_objects.md](https://github.com/python/cpython/tree/3.15/InternalDocs/code_objects.md)를 참조하세요. 해당 [프레임](../reference/datamodel.md#frame-objects)에서 [`f_trace_lines`](../reference/datamodel.md#frame.f_trace_lines "frame.f_trace_lines")를 [`False`](../builtins/constants.md#False "False")로 설정하여 프레임에 대한 줄별 이벤트를 비활성화할 수 있습니다.

  **`'return'`**
    함수(또는 다른 코드 블록)가 반환하려고 합니다. 지역 추적 함수가 호출됩니다; *arg*는 반환될 값이거나, 예외가 발생하여 이벤트가 발생한 경우는 `None`입니다. 추적 함수의 반환 값은 무시됩니다.

  **`'exception'`**
    예외가 발생했습니다. 지역 추적 함수가 호출됩니다; *arg*는 튜플 `(exception, value, traceback)`입니다; 반환 값은 새로운 지역 추적 함수를 지정합니다.

  **`'opcode'`**
    인터프리터가 새 옵코드(opcode)를 실행하려고 합니다 (opcode 세부 사항은 [`dis`](dis.md#module-dis "dis: Disassembler for Python bytecode.")를 참조하십시오). 지역 추적 함수가 호출됩니다; *arg*는 `None`입니다; 반환 값은 새로운 지역 추적 함수를 지정합니다. 옵코드 별 이벤트는 기본적으로 발생하지 않습니다; 해당 [프레임](../reference/datamodel.md#frame-objects)에서 [`f_trace_opcodes`](../reference/datamodel.md#frame.f_trace_opcodes "frame.f_trace_opcodes")를 [`True`](../builtins/constants.md#True "True")로 설정하여 명시적으로 요청해야 합니다.

  호출자 체인을 따라 예외가 전파됨에 따라, 각 수준에서 `'exception'` 이벤트가 생성됨에 유의하십시오.

  더 세분된 사용을 위해, 이미 설치된 추적 함수의 반환 값을 통해 간접적으로 설정되는 것에 의존하는 대신, `frame.f_trace = tracefunc`를 명시적으로 대입하여 추적 함수를 설정할 수 있습니다. 이것은 현재 프레임에서 추적 함수를 활성화하는 데에도 필요한데, [`settrace()`](#sys.settrace "sys.settrace")가 하지 않는 일입니다. 이것이 작동하려면 실행 시간 추적 장치를 활성화하기 위해 전역 추적 함수가 `settrace()`로 설치되어 있어야 하지만, 같은 추적 함수 일 필요는 없음에 유의하십시오 (예를 들어, 각 프레임에서 즉시 비활성화되도록 단순히 `None`을 반환하는 오버헤드가 낮은 추적 함수일 수 있습니다).

  코드와 프레임 객체에 대한 자세한 내용은 [표준형 계층](../reference/datamodel.md#types)를 참조하십시오.

  인자 없이 [감사 이벤트](#auditing) `sys.settrace`를 발생시킵니다.

  [`settrace()`](#sys.settrace "sys.settrace") 함수는 오직 디버거, 프로파일러, 커버리지(coverage) 도구 등을 구현하기 위한 것입니다. 그 동작은 언어 정의의 일부라기보다는 구현 플랫폼의 일부라서, 모든 파이썬 구현에서 사용 가능한 것은 아닙니다.

  버전 3.7에서 변경: `'opcode'` 이벤트 유형이 추가되었습니다; [`f_trace_lines`](../reference/datamodel.md#frame.f_trace_lines "frame.f_trace_lines")와 [`f_trace_opcodes`](../reference/datamodel.md#frame.f_trace_opcodes "frame.f_trace_opcodes") 어트리뷰트가 프레임에 추가되었습니다

**sys.set_asyncgen_hooks(*[firstiter] [, finalizer]*)**
  두 개의 선택적 키워드 인자를 받아들이는데, 모두 [비동기 제너레이터 이터레이터](../glossary.md#term-asynchronous-generator-iterator)를 인자로 받아들이는 콜러블입니다. 비동기 제너레이터가 처음으로 이터레이트 될 때 *firstiter* 콜러블이 호출됩니다. 비동기 제너레이터가 가비지 수거될 때 *finalizer*가 호출됩니다.

  인자 없이 [감사 이벤트](#auditing) `sys.set_asyncgen_hooks_firstiter`를 발생시킵니다.

  인자 없이 [감사 이벤트](#auditing) `sys.set_asyncgen_hooks_finalizer`를 발생시킵니다.

  하부 API는 두 개의 호출로 구성되기 때문에, 두 개의 감사 이벤트가 발생합니다, 각각은 자체 이벤트를 발생시켜야 합니다.

  버전 3.6에 추가: 자세한 내용은 [**PEP 525**](https://peps.python.org/pep-0525/)를 참조하고, *finalizer* 메서드의 참조 예제는 [Lib/asyncio/base_events.py](https://github.com/python/cpython/tree/3.15/Lib/asyncio/base_events.py)에 있는 `asyncio.BaseEventLoop._asyncgen_finalizer_hook`의 구현을 참조하세요

  참고

  이 함수는 잠정적(provisional)으로 추가되었습니다 (자세한 내용은 [**PEP 411**](https://peps.python.org/pep-0411/)을 참조하십시오).

**sys.set_coroutine_origin_tracking_depth(*depth*)**
  코루틴 원점 추적을 활성화하거나 비활성화하도록 합니다. 활성화하면, 코루틴 객체의 `cr_origin` 어트리뷰트에 코루틴 객체가 만들어진 트레이스백을 설명하는 (파일명, 줄 번호, 함수 이름) 튜플이 포함됩니다. 가장 최근의 호출이 먼저 옵니다. 비활성화하면 `cr_origin`은 `None`입니다.

  활성화하려면 0보다 큰 *depth* 값을 전달하세요. 이는 정보를 캡처할 프레임의 수를 설정합니다. 비활성화하려면 *depth*를 0으로 설정하세요.

  이 설정은 스레드에 한정됩니다.

  버전 3.7에 추가.

  참고

  이 함수는 잠정적(provisional)으로 추가되었습니다 (자세한 내용은 [**PEP 411**](https://peps.python.org/pep-0411/)을 참조하십시오). 디버깅 목적으로만 사용하십시오.

**sys.activate_stack_trampoline(*backend*, */*)**
  스택 프로파일러 트램펄린 *backend*를 활성화합니다. 지원되는 백엔드는 `"perf"`뿐입니다.

  JIT가 활성화되어 있으면 스택 트램펄린을 활성화할 수 없습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.12에 추가.

  더 보기

  - [perf map 호환 프로파일러에 대한 파이썬 지원](../howto/perf_profiling.md#perf-profiling)
  - <https://perf.wiki.kernel.org>

**sys.deactivate_stack_trampoline()**
  현재 스택 프로파일러 트램펄린 백엔드를 비활성화합니다.

  활성화된 스택 프로파일러가 없으면, 이 함수는 아무런 효과가 없습니다.

  [가용성](intro.md#availability): Linux.

  버전 3.12에 추가.

**sys.is_stack_trampoline_active()**
  스택 프로파일러 트램펄린이 활성화되어 있으면 `True`를 반환합니다.

  [가용성](intro.md#availability): Linux.

  버전 3.12에 추가.

**sys.remote_exec(*pid*, *script*)**
  주어진 *pid*를 가진 원격 프로세스에서 파이썬 코드를 담은 파일인 *script*를 실행합니다.

  이 함수는 즉시 반환하며, 코드는 시그널이 처리되는 방식과 비슷하게 다음에 가능한 기회에 대상 프로세스의 메인 스레드에서 실행됩니다. 코드가 언제 실행되었는지 확인하는 인터페이스는 없습니다. 원격 프로세스가 파일을 읽으려고 할 때 파일이 여전히 존재하고 덮어쓰이지 않았음을 보장하는 것은 호출자의 책임입니다.

  원격 프로세스는 로컬 프로세스와 주 버전 및 부 버전이 같은 CPython 인터프리터를 실행하고 있어야 합니다. 로컬 인터프리터나 원격 인터프리터 중 하나가 시험판(알파, 베타 또는 릴리스 후보)이면, 로컬과 원격 인터프리터는 정확히 같은 버전이어야 합니다.

  원격 디버깅 메커니즘에 대한 자세한 정보는 [원격 디버깅 연결 프로토콜](../howto/remote_debugging.md#remote-debugging)을 참조하세요.

  코드가 원격 프로세스에서 실행될 때, *pid*와 스크립트 파일의 경로로 [감사 이벤트](#auditing) `sys.remote_exec`가 발생합니다. 이 이벤트는 [`sys.remote_exec()`](#sys.remote_exec "sys.remote_exec")를 호출한 프로세스에서 발생합니다.

  스크립트가 원격 프로세스에서 실행될 때, 원격 프로세스에서의 경로로 [감사 이벤트](#auditing) `cpython.remote_debugger_script`가 발생합니다. 이 이벤트는 [`sys.remote_exec()`](#sys.remote_exec "sys.remote_exec")를 호출한 프로세스가 아니라 원격 프로세스에서 발생합니다.

  [가용성](intro.md#availability): Unix, Windows.

  버전 3.14에 추가: 자세한 내용은 [**PEP 768**](https://peps.python.org/pep-0768/)을 참조하세요.

**sys._enablelegacywindowsfsencoding()**
  3.6 이전의 파이썬 버전과 일관성을 유지하기 위해, [파일 시스템 인코딩과 에러 처리기](../glossary.md#term-filesystem-encoding-and-error-handler)를 각각 ‘mbcs’와 ‘replace’로 변경합니다.

  이것은 파이썬을 시작하기 전에 [`PYTHONLEGACYWINDOWSFSENCODING`](../using/cmdline.md#envvar-PYTHONLEGACYWINDOWSFSENCODING) 환경 변수를 정의하는 것과 동등합니다.

  [`sys.getfilesystemencoding()`](#sys.getfilesystemencoding "sys.getfilesystemencoding")과 [`sys.getfilesystemencodeerrors()`](#sys.getfilesystemencodeerrors "sys.getfilesystemencodeerrors")도 참조하세요.

  [가용성](intro.md#availability): Windows.

  참고

  파이썬이 시작된 후 파일 시스템 인코딩을 변경하는 것은 위험합니다. 이전 fsencoding이나 이전 fsencoding으로 인코딩된 경로가 어딘가에 캐시되어 있을 수 있기 때문입니다. 대신 [`PYTHONLEGACYWINDOWSFSENCODING`](../using/cmdline.md#envvar-PYTHONLEGACYWINDOWSFSENCODING)을 사용하세요.

  버전 3.6에 추가: 자세한 내용은 [**PEP 529**](https://peps.python.org/pep-0529/)를 참조하십시오.

  Deprecated since version 3.13, will be removed in version 3.16: 대신 [`PYTHONLEGACYWINDOWSFSENCODING`](../using/cmdline.md#envvar-PYTHONLEGACYWINDOWSFSENCODING)을 사용하세요.

**sys.stdin**

**sys.stdout**

**sys.stderr**
  인터프리터가 표준 입력, 출력 및 에러에 사용하는 [파일 객체](../glossary.md#term-file-object):

  - `stdin`는 모든 대화식 입력에 사용됩니다 ([`input()`](../builtins/functions.md#input "input") 호출을 포함합니다);
  - `stdout`은 [`print()`](../builtins/functions.md#print "print")와 [표현식](../glossary.md#term-expression) 문장의 출력과 [`input()`](../builtins/functions.md#input "input")의 프롬프트에 사용됩니다;
  - 인터프리터 자신의 프롬프트와 에러 메시지는 `stderr`로 갑니다.

  이 스트림은 [`open()`](../builtins/functions.md#open "open") 함수에 의해 반환되는 것과 같은 일반적인 [텍스트 파일](../glossary.md#term-text-file)입니다. 매개 변수는 다음과 같이 선택됩니다:

  - 인코딩과 에러 처리는 [`PyConfig.stdio_encoding`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.stdio_encoding "PyConfig.stdio_encoding")과 [`PyConfig.stdio_errors`](https://docs.python.org/3.15/c-api/init_config.html#c.PyConfig.stdio_errors "PyConfig.stdio_errors")로 초기화됩니다.

    윈도우에서는, 콘솔 장치에 UTF-8이 사용됩니다. 디스크 파일과 파이프와 같은 비문자 장치는 시스템 로케일 인코딩(즉, ANSI 코드 페이지)을 사용합니다. NUL(즉, `isatty()`가 `True`를 반환하는)과 같은 비 콘솔 문자 장치는 시작 시에 콘솔 입력과 출력 코드 페이지의 값을 각각 stdin과 stdout/stderr에 사용합니다. 프로세스가 초기에 콘솔에 연결되지 않았으면 시스템 [로케일 인코딩](../glossary.md#term-locale-encoding)이 기본값입니다.

    파이썬을 시작하기 전에 환경 변수 PYTHONLEGACYWINDOWSSTDIO를 설정하여 콘솔의 특수 동작을 재정의할 수 있습니다. 이 경우, 콘솔 코드 페이지는 다른 모든 문자 장치에서처럼 사용됩니다.

    모든 플랫폼에서, 파이썬을 시작하기 전에 [`PYTHONIOENCODING`](../using/cmdline.md#envvar-PYTHONIOENCODING) 환경 변수를 설정하거나 새로운 [`-X`](../using/cmdline.md#cmdoption-X) `utf8` 명령 줄 옵션과 [`PYTHONUTF8`](../using/cmdline.md#envvar-PYTHONUTF8) 환경 변수를 사용하여 문자 인코딩을 재정의할 수 있습니다. 그러나, 윈도우 콘솔의 경우, [`PYTHONLEGACYWINDOWSSTDIO`](../using/cmdline.md#envvar-PYTHONLEGACYWINDOWSSTDIO) 도 설정했을 때만 적용됩니다.
  - 대화형일 때, `stdout` 스트림은 줄 버퍼링 됩니다. 그렇지 않으면, 일반 텍스트 파일처럼 블록 버퍼링 됩니다. `stderr` 스트림은 두 경우 모두 줄 버퍼링 됩니다. [`-u`](../using/cmdline.md#cmdoption-u) 명령 줄 옵션을 전달하거나 [`PYTHONUNBUFFERED`](../using/cmdline.md#envvar-PYTHONUNBUFFERED) 환경 변수를 설정하여 두 스트림을 모두 버퍼링하지 않을 수 있습니다.

  버전 3.9에서 변경: 비 대화형 `stderr`은 이제 완전히 버퍼링 되는 대신 줄 버퍼링 됩니다.

  참고

  표준 스트림에서 바이너리 데이터를 읽거나 표준 스트림으로 바이너리 데이터를 쓰려면, 하부 바이너리 [`buffer`](io.md#io.TextIOBase.buffer "io.TextIOBase.buffer") 객체를 사용하십시오. 예를 들어, 바이트열을 [`stdout`](#sys.stdout "sys.stdout")에 쓰려면, `sys.stdout.buffer.write(b'abc')`를 사용하십시오.

  그러나, 라이브러리를 작성하고 있다면 (그리고 코드가 실행될 문맥을 제어하지 않으면), 표준 스트림은 `buffer` 어트리뷰트를 지원하지 않는 [`io.StringIO`](io.md#io.StringIO "io.StringIO")와 같은 파일류 객체로 대체 될 수 있음을 유의하십시오.

**sys.__stdin__**

**sys.__stdout__**

**sys.__stderr__**
  이 객체는 프로그램 시작 시 `stdin`, `stderr` 및 `stdout`의 원래 값을 포함합니다. 이들은 파이널리제이션 중에 사용되며, `sys.std*` 객체가 리디렉션 되었는지에 관계없이 실제 표준 스트림으로 인쇄하는 데 유용할 수 있습니다.

  또한 잘못된 객체로 덮어쓴 경우 실제 파일을 알려진 작동하는 파일 객체로 복원하는 데 사용할 수 있습니다. 그러나, 이를 수행하기 위해 선호되는 방법은 이전 스트림을 교체하기 전에 명시적으로 저장하고, 저장된 객체를 복원하는 것입니다.

  참고

  일부 조건에서, `stdin`, `stdout` 및 `stderr` 뿐만 아니라 원래 값 `__stdin__`, `__stdout__` 및 `__stderr__`은 `None`일 수 있습니다. 보통 콘솔에 연결되지 않은 윈도우 GUI 앱과 **pythonw**로 시작된 파이썬 앱이 이런 경우입니다.

**sys.stdlib_module_names**
  표준 라이브러리 모듈의 이름을 담은 문자열의 frozenset.

  모든 플랫폼에서 같습니다. 일부 플랫폼에서 사용할 수 없는 모듈과 파이썬 빌드 시 비활성화된 모듈도 나열됩니다. 순수 파이썬, 내장, 고정(frozen) 및 확장 모듈 등 모든 종류의 모듈이 나열됩니다. 테스트 모듈은 제외됩니다.

  패키지의 경우, 주 패키지만 나열됩니다. 서브 패키지와 서브 모듈은 나열되지 않습니다. 예를 들어, `email` 패키지는 나열되지만, `email.mime` 서브 패키지와 `email.message` 서브 모듈은 나열되지 않습니다.

  [`sys.builtin_module_names`](#sys.builtin_module_names "sys.builtin_module_names") 목록도 참조하세요.

  버전 3.10에 추가.

**sys.thread_info**
  스레드 구현에 대한 정보를 담은 [네임드 튜플](../glossary.md#term-named-tuple).

  **thread_info.name**
    스레드 구현 이름:

    - `"nt"`: 윈도우 스레드
    - `"pthread"`: POSIX 스레드
    - `"pthread-stubs"`: 스텁 POSIX 스레드 (스레딩을 지원하지 않는 WebAssembly 플랫폼에서)
    - `"solaris"`: 솔라리스 스레드

  **thread_info.lock**
    록 구현 이름:

    - `"semaphore"`: 록이 세마포어를 사용합니다 (파이썬 3.14 이하)
    - `"mutex+cond"`: 록이 뮤텍스와 조건 변수를 사용합니다 (파이썬 3.14 이하)
    - `"pymutex"`: 록이 [`PyMutex`](https://docs.python.org/3.15/c-api/synchronization.html#c.PyMutex "PyMutex") 구현을 사용합니다 (파이썬 3.15 이상)
    - 이 정보를 알 수 없으면 `None`

  **thread_info.version**
    스레드 라이브러리의 이름과 버전. 문자열이거나, 이 정보를 알 수 없으면 `None`입니다.

  버전 3.3에 추가.

**sys.tracebacklimit**
  이 변수가 정숫값으로 설정되면, 처리되지 않은 예외가 발생할 때 인쇄되는 트레이스백 정보의 최대 수준 수를 결정합니다. 기본값은 `1000`입니다. `0` 이하로 설정하면, 모든 트레이스백 정보가 억제되고 예외 형과 값만 인쇄됩니다.

**sys.unraisablehook(*unraisable*, */*)**
  발생시킬 수 없는 예외(unraisable exception)를 처리합니다.

  예외가 발생했지만, 파이썬이 예외를 처리할 방법이 없을 때 호출됩니다. 예를 들어, 파괴자가 예외를 발생시키거나 가비지 수거 ([`gc.collect()`](gc.md#gc.collect "gc.collect")) 중에.

  *unraisable* 인자에는 다음과 같은 어트리뷰트가 있습니다:

  - `exc_type`: 예외 형.
  - `exc_value`: 예외 값. `None`일 수 있습니다.
  - `exc_traceback`: 예외 트레이스백, `None`일 수 있습니다.
  - `err_msg`: 에러 메시지, `None`일 수 있습니다.
  - `object`: 예외를 발생시킨 객체, `None`일 수 있습니다.

  기본 훅은 `err_msg`와 `object`를 `f'{err_msg}: {object!r}'`로 포맷합니다. `err_msg`가 `None`이면 “Exception ignored in” 에러 메시지를 사용합니다. [`traceback`](traceback.md#module-traceback "traceback: Print or retrieve a stack traceback.") 모듈과 비슷하게, 기본적으로 예외에 색상을 추가합니다. 이것은 [환경 변수](../using/cmdline.md#using-on-controlling-color)를 사용하여 비활성화할 수 있습니다.

  [`sys.unraisablehook()`](#sys.unraisablehook "sys.unraisablehook") 은 발생시킬 수 없는 예외 처리 방법을 제어하기 위해 재정의될 수 있습니다.

  버전 3.15에서 변경: 이제 예외가 색상이 있는 텍스트로 인쇄됩니다.

  더 보기

  잡히지 않은 예외를 처리하는 [`excepthook()`](#sys.excepthook "sys.excepthook").

  경고

  사용자 정의 훅을 사용하여 `exc_value`를 저장하면 참조 순환이 만들어질 수 있습니다. 예외가 더는 필요하지 않을 때 참조 순환을 끊기 위해 명시적으로 지워야 합니다.

  사용자 정의 훅을 사용하여 `object`를 저장하면 파이널라이즈 중인 객체로 설정될 때 그것을 되살릴 수 있습니다. 객체 되살림을 방지하려면 사용자 정의 훅이 완료된 후 `object`를 저장하지 마십시오.

  처리할 수 없는 예외가 발생할 때 인자 *hook*, *unraisable*로 감사 이벤트 `sys.unraisablehook`을 발생시킵니다. *unraisable* 객체는 훅에 전달되는 것과 같습니다. 아무런 훅도 설정되지 않았으면, *hook*은 `None` 일 수 있습니다.

  버전 3.8에 추가.

**sys.version**
  파이썬 인터프리터의 버전 번호와 빌드 번호 및 사용된 컴파일러에 대한 추가 정보가 포함된 문자열. 이 문자열은 대화식 인터프리터가 시작될 때 표시됩니다. 여기서 버전 정보를 추출하지 말고, [`version_info`](#sys.version_info "sys.version_info")와 [`platform`](platform.md#module-platform "platform: Retrieves as much platform identifying data as possible.") 모듈이 제공하는 함수를 사용하십시오.

**sys.api_version**
  C API 버전으로, C 매크로 [`PYTHON_API_VERSION`](https://docs.python.org/3.15/c-api/module.html#c.PYTHON_API_VERSION "PYTHON_API_VERSION")과 동등합니다. 하위 호환성을 위해 정의되었습니다.

  현재, 이 상수는 새 파이썬 버전에서 업데이트되지 않으며, 버전 관리에 유용하지 않습니다. 이것은 향후 변경될 수 있습니다.

**sys.version_info**
  버전 번호의 5가지 구성 요소를 포함하는 튜플: *major*, *minor*, *micro*, *releaselevel* 및 *serial*. *releaselevel*을 제외한 모든 값은 정수입니다; 릴리스 수준은 `'alpha'`, `'beta'`, `'candidate'` 또는 `'final'`입니다. 파이썬 버전 2.0에 해당하는 `version_info` 값은 `\ (2, 0, 0, 'final', 0)`입니다. 구성 요소는 이름으로도 액세스 할 수 있어서, `sys.version_info[0]`는 `sys.version_info.major`와 동등합니다.

  버전 3.1에서 변경: 이름있는 구성 요소 어트리뷰트를 추가했습니다.

**sys.warnoptions**
  이것은 경고 프레임워크의 구현 세부 사항입니다; 이 값을 수정하지 마십시오. 경고 프레임워크에 대한 자세한 정보는 [`warnings`](warnings.md#module-warnings "warnings: Issue warning messages and control their disposition.") 모듈을 참조하십시오.

**sys.winver**
  윈도우 플랫폼에서 레지스트리 키를 구성하는 데 사용되는 버전 번호. 이것은 파이썬 DLL에 문자열 리소스 1000으로 저장됩니다. 값은 보통 실행 중인 파이썬 인터프리터의 주 버전과 부 버전입니다. 정보 제공을 위해 `sys` 모듈에서 제공합니다. 이 값을 수정해도 파이썬이 사용하는 레지스트리 키에는 영향을 주지 않습니다.

  [가용성](intro.md#availability): Windows.

**sys.monitoring**
  콜백을 등록하고 모니터링 이벤트를 제어하기 위한 함수와 상수를 담은 이름 공간. 자세한 내용은 [`sys.monitoring`](sys.monitoring.md#module-sys.monitoring "sys.monitoring: Access and control event monitoring")을 참조하세요.

**sys._xoptions**
  [`-X`](../using/cmdline.md#cmdoption-X) 명령 줄 옵션을 통해 전달된 다양한 구현 특정 플래그의 딕셔너리. 옵션 이름은 명시적으로 지정되면 그들의 값으로, 그렇지 않으면 [`True`](../builtins/constants.md#True "True")로 매핑됩니다. 예:

  ```shell-session
  $ ./python -Xa=b -Xc
  Python 3.2a3+ (py3k, Oct 16 2010, 20:14:50)
  [GCC 4.4.3] on linux2
  Type "help", "copyright", "credits" or "license" for more information.
  >>> import sys
  >>> sys._xoptions
  {'a': 'b', 'c': True}
  ```

  이는 [`-X`](../using/cmdline.md#cmdoption-X)를 통해 전달된 옵션에 액세스하는 CPython 특정 방법입니다. 다른 구현은 다른 수단을 통해, 또는 전혀 노출하지 않을 수 있습니다.

  버전 3.2에 추가.

인용

[[C99](#id1)]

ISO/IEC 9899:1999. “Programming languages – C.” 이 표준의 공개 초안은 <https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1256.pdf>에 있습니다.
