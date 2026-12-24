<!-- 원문: https://www.postgresql.org/docs/19/plperl.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43장. PL/Perl: Perl 절차적 언어 {#PLPERL}

PL/Perl은 [Perl 프로그래밍 언어](https://www.perl.org)로 PostgreSQL 함수와 프로시저를 작성할 수 있게 하는 로드 가능한 절차적 언어입니다.

PL/Perl을 사용하는 주된 장점은 저장 함수와 프로시저 안에서 Perl에서 사용할 수 있는 다양한 "문자열 가공" 연산자와 함수를 사용할 수 있다는 것입니다. PL/pgSQL에서 제공하는 문자열 함수와 제어 구조보다 Perl을 사용하면 복잡한 문자열을 파싱하기가 더 쉬울 수 있습니다.

특정 데이터베이스에 PL/Perl을 설치하려면 `CREATE EXTENSION plperl`을 사용하세요.

!!! tip "Tip"

    언어를 `template1`에 설치하면 이후에 생성되는 모든 데이터베이스에 그 언어가 자동으로 설치됩니다.

!!! note "Note"

    소스 패키지 사용자는 설치 과정에서 PL/Perl 빌드를 특별히 활성화해야 합니다. (자세한 내용은 [17장](installation.md)을 참고하세요.) 바이너리 패키지 사용자는 별도의 하위 패키지에서 PL/Perl을 찾을 수 있습니다.

**목차**

-   [43.1. PL/Perl 함수와 인수](plperl-funcs.md)
-   [43.2. PL/Perl의 데이터 값](plperl-data.md)
-   [43.3. 내장 함수](plperl-builtins.md)
    -   [43.3.1. PL/Perl에서 데이터베이스 접근하기](plperl-builtins.md#PLPERL-DATABASE)
    -   [43.3.2. PL/Perl의 유틸리티 함수](plperl-builtins.md#PLPERL-UTILITY-FUNCTIONS)
-   [43.4. PL/Perl의 전역 값](plperl-global.md)
-   [43.5. 신뢰할 수 있는 PL/Perl과 신뢰할 수 없는 PL/Perl](plperl-trusted.md)
-   [43.6. PL/Perl 트리거](plperl-triggers.md)
-   [43.7. PL/Perl 이벤트 트리거](plperl-event-triggers.md)
-   [43.8. PL/Perl의 내부 동작](plperl-under-the-hood.md)
    -   [43.8.1. 구성](plperl-under-the-hood.md#PLPERL-CONFIG)
    -   [43.8.2. 제한 사항과 누락된 기능](plperl-under-the-hood.md#PLPERL-MISSING)
