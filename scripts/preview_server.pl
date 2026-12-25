#!/usr/bin/perl
# Tiny static server for looking at a project/style in a browser WITHOUT Node (Git for Windows ships perl; the usual
# PowerShell HttpListener approach gets blocked by antivirus). Optional POST /__save writes the body (base64 or a dataURL)
# to a file, used to save style-sheet.png from sheet.html.
#   perl preview_server.pl <folder> [port=8791] [save-file]      then open http://127.0.0.1:8791/index.html?t=5&res=0.5&aa=0&shadow=1024
#   frames: in the page console  OP.draw(t)  then screenshot; all frames:  for (t=0;t<OP.duration();t+=0.25) OP.draw(t)
# Stop it with:  kill $(ps -ef | grep preview_server | grep -v grep | awk '{print $2}')
use strict; use IO::Socket::INET; use MIME::Base64;
my $root = shift or die "folder?"; my $port = shift || 8791; my $save = shift;
my %mime = ('.html'=>'text/html','.js'=>'text/javascript','.mjs'=>'text/javascript','.json'=>'application/json','.otf'=>'font/otf','.ttf'=>'font/ttf','.png'=>'image/png','.wav'=>'audio/wav');
my $srv = IO::Socket::INET->new(Listen=>20, LocalAddr=>'127.0.0.1', LocalPort=>$port, ReuseAddr=>1) or die $!;
$SIG{CHLD} = 'IGNORE';
while (my $c = $srv->accept) {
  my $pid = fork(); if ($pid) { close $c; next; }
  binmode $c; my $req = <$c>; my ($m, $path) = $req =~ m{^(\w+)\s+([^\s?]+)}; my $len = 0;
  while (my $l = <$c>) { last if $l =~ /^\r?\n$/; $len = $1 if $l =~ /^Content-Length:\s*(\d+)/i }
  if ($m eq 'POST' && $path eq '/__save' && $save) { my $body = ''; read($c, $body, $len); $body =~ s/^data:[^,]*,//; open my $o, '>:raw', $save or die; print $o decode_base64($body); close $o;
    print $c "HTTP/1.1 200 OK\r\nContent-Length: 2\r\nConnection: close\r\n\r\nok"; close $c; exit 0; }
  $path = '/index.html' if !$path || $path eq '/'; $path =~ s/%([0-9A-Fa-f]{2})/chr(hex($1))/ge; my $f = "$root$path";
  if ($path !~ /\.\./ && -f $f) { my ($ext) = $f =~ /(\.[^.]+)$/; open my $fh, '<:raw', $f; local $/; my $d = <$fh>; close $fh;
    print $c "HTTP/1.1 200 OK\r\nContent-Type: ".($mime{$ext}||'application/octet-stream')."\r\nContent-Length: ".length($d)."\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"; print $c $d; }
  else { print $c "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"; }
  close $c; exit 0;
}
