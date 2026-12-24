<!-- 원문: https://www.postgresql.org/docs/19/plperl-trusted.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 43.5. 신뢰할 수 있는 PL/Perl과 신뢰할 수 없는 PL/Perl {#PLPERL-TRUSTED}

보통 PL/Perl은 `plperl`이라는 이름의 "신뢰할 수 있는" 프로그래밍 언어로 설치됩니다. 이 설정에서는 보안을 유지하기 위해 특정 Perl 작업이 비활성화됩니다. 일반적으로 제한되는 작업은 환경과 상호 작용하는 작업입니다. 여기에는 파일 핸들 작업, `require`, (외부 모듈에 대한) `use`가 포함됩니다. C 함수가 할 수 있는 것처럼 데이터베이스 서버 프로세스의 내부에 접근하거나 서버 프로세스의 권한으로 OS 수준의 접근을 얻는 방법은 없습니다. 따라서 권한이 없는 어떤 데이터베이스 사용자에게도 이 언어의 사용을 허용할 수 있습니다.

!!! warning "Warning"

    신뢰할 수 있는 PL/Perl은 보안을 유지하기 위해 Perl `Opcode` 모듈에 의존합니다. Perl은 이 모듈이 신뢰할 수 있는 PL/Perl 사용 사례에 효과적이지 않다고 [문서화합니다](https://perldoc.perl.org/Opcode#WARNING). 보안 요구 사항이 이 경고의 불확실성과 양립할 수 없으면 `REVOKE USAGE ON LANGUAGE plperl FROM PUBLIC`을 실행하는 것을 고려하세요.

다음은 보안상의 이유로 파일 시스템 작업이 허용되지 않아 동작하지 않는 함수의 예입니다.

```sql
CREATE FUNCTION badfunc() RETURNS integer AS $$
    my $tmpfile = "/tmp/badfile";
    open my $fh, '>', $tmpfile
        or elog(ERROR, qq{could not open the file "$tmpfile": $!});
    print $fh "Testing writing to a file\n";
    close $fh or elog(ERROR, qq{could not close the file "$tmpfile": $!});
    return 1;
$$ LANGUAGE plperl;
```

금지된 작업의 사용이 검증기에 적발되므로 이 함수의 생성은 실패합니다.

때로는 제한되지 않는 Perl 함수를 작성하는 것이 바람직합니다. 예를 들어 메일을 보내는 Perl 함수가 필요할 수 있습니다. 이런 경우를 처리하기 위해 PL/Perl을 "신뢰할 수 없는" 언어(보통 PL/PerlU라고 함)로 설치할 수도 있습니다. 이 경우 완전한 Perl 언어를 사용할 수 있습니다. 언어를 설치할 때 언어 이름 `plperlu`를 사용하면 신뢰할 수 없는 PL/Perl 변형이 선택됩니다.

PL/PerlU 함수는 데이터베이스 관리자로 로그인한 사용자가 할 수 있는 모든 일을 할 수 있으므로, 함수 작성자는 함수를 원치 않는 일을 하는 데 사용할 수 없도록 주의해야 합니다. 데이터베이스 시스템은 데이터베이스 슈퍼유저만 신뢰할 수 없는 언어로 함수를 생성하도록 허용한다는 점에 유의하세요.

위의 함수를 슈퍼유저가 `plperlu` 언어를 사용하여 생성했다면 실행이 성공합니다.

마찬가지로 Perl로 작성한 익명 코드 블록은 언어를 `plperl` 대신 `plperlu`로 지정하면 제한된 작업을 사용할 수 있지만, 호출자가 슈퍼유저여야 합니다.

!!! note "Note"

    PL/Perl 함수는 SQL 역할마다 별도의 Perl 인터프리터에서 실행되는 반면, 주어진 세션에서 실행되는 모든 PL/PerlU 함수는 단일 Perl 인터프리터(PL/Perl 함수에 사용하는 인터프리터 중 어느 것도 아닙니다)에서 실행됩니다. 이렇게 하면 PL/PerlU 함수끼리 데이터를 자유롭게 공유할 수 있지만, PL/Perl 함수와 PL/PerlU 함수 사이에는 통신할 수 없습니다.

!!! note "Note"

    Perl은 적절한 플래그, 즉 `usemultiplicity`나 `useithreads` 중 하나로 빌드하지 않으면 한 프로세스 안에서 여러 인터프리터를 지원할 수 없습니다. (실제로 스레드를 사용해야 하는 경우가 아니라면 `usemultiplicity`를 사용하는 것이 좋습니다. 자세한 내용은 perlembed man 페이지를 참고하세요.) 이렇게 빌드하지 않은 Perl로 PL/Perl을 사용하면 세션마다 하나의 Perl 인터프리터만 가질 수 있으므로, 하나의 세션은 PL/PerlU 함수만 실행하거나 모두 같은 SQL 역할이 호출한 PL/Perl 함수만 실행할 수 있습니다.
