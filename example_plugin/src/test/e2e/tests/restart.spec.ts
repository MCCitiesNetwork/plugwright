import { expect, test } from '@plugwright/runner';
import type { ServerWrapper } from '@plugwright/runner';

const options = { requires: { restart: true, consoleOutput: 'full' as const }, timeout: 180_000 };

/** Where the line first shows up in the server log since the test began. */
function lineIndex(server: ServerWrapper, line: string): number {
  const index = server.session.consoleLog.slice(server.startIndex).findIndex(text => text.includes(line));
  if (index === -1) throw new Error(`The server never logged "${line}"`);
  return index;
}

test('restart disconnects players before the server stops', options, async ({ player, server }) => {
  const left = `${player.username} lost connection`;
  await server.restart();
  expect(lineIndex(server, left)).toBeLessThan(lineIndex(server, 'Disabling ExamplePlugin'));

  await player.rejoin();
  player.chat('/balance');
  await expect(player).toHaveReceivedMessage('$1000');
});

test('restart with keepPlayers stops the server with players online', options, async ({ player, server }) => {
  const left = `${player.username} lost connection`;
  await server.restart({ keepPlayers: true });
  expect(lineIndex(server, 'Disabling ExamplePlugin')).toBeLessThan(lineIndex(server, left));

  await player.rejoin();
  player.chat('/balance');
  await expect(player).toHaveReceivedMessage('$1000');
});
