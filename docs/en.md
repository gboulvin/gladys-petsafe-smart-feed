# Petsafe Smart Feed

Control your PetSafe Smart Feed pet feeders from Gladys.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Petsafe Smart Feed** and click **Install**.
3. Wait for the container to start.

## Configuration

The integration only works through the PetSafe cloud (no local access). It does not store your password: it needs the **Cognito client id** of the PetSafe app and a **refresh token** of your account, which you obtain once by signing in to PetSafe's authentication service (email code) with a Cognito tool. Fill in both fields, optionally the number of portions per meal (1 portion = 1/8 cup) and the refresh interval, then save. Use **Test the PetSafe connection** to check.

> The cloud endpoints are not documented by PetSafe: they were written from the community client of the Home Assistant integration and not checked against a real account. Please report any difference.

## Usage

Each feeder of your account becomes a device with a **Feed** button (dispenses the configured portions), a **Slow feed** switch and a **Food level** sensor (the feeder only reports full, low or empty: 100 %, 25 % or 0 %).

## Scenes and dashboards

- Trigger **Food running low**: fired once when a feeder goes from full to low or empty (filter by feeder and level).
- Action **Feed the pet**: dispenses a meal (feeder, portions); outputs `dispensed` and `portions`.
- Action **Refresh the feeders**: reads the cloud again; output `feeders`.
- Widget **Pet feeders**: food level of each feeder and a feed button (4 feeders at most).

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-petsafe-smart-feed/issues).
